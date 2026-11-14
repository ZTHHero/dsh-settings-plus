param(
    [Parameter(Mandatory = $true)][ValidateSet('save', 'restore', 'watch')][string]$Mode,
    [Parameter(Mandatory = $true)][int]$MainPid,
    [Parameter(Mandatory = $true)][string]$StatePath
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

$code = @'
using System;
using System.Runtime.InteropServices;
using System.Text;

public static class DshWindowState {
    [StructLayout(LayoutKind.Sequential)]
    public struct RECT {
        public int Left;
        public int Top;
        public int Right;
        public int Bottom;
    }

    [StructLayout(LayoutKind.Sequential)]
    public struct POINT {
        public int X;
        public int Y;
    }

    [StructLayout(LayoutKind.Sequential)]
    public struct WINDOWPLACEMENT {
        public int length;
        public int flags;
        public int showCmd;
        public POINT ptMinPosition;
        public POINT ptMaxPosition;
        public RECT rcNormalPosition;
    }

    public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

    [DllImport("user32.dll")]
    public static extern bool EnumWindows(EnumWindowsProc callback, IntPtr lParam);

    [DllImport("user32.dll")]
    public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint processId);

    [DllImport("user32.dll")]
    public static extern IntPtr GetWindow(IntPtr hWnd, uint command);

    [DllImport("user32.dll", EntryPoint = "GetWindowLongPtrW")]
    public static extern IntPtr GetWindowLongPtr(IntPtr hWnd, int index);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    public static extern int GetClassName(IntPtr hWnd, StringBuilder className, int maxCount);

    [DllImport("user32.dll")]
    public static extern bool GetWindowRect(IntPtr hWnd, out RECT rect);

    [DllImport("user32.dll")]
    public static extern bool GetWindowPlacement(IntPtr hWnd, ref WINDOWPLACEMENT placement);

    [DllImport("user32.dll")]
    public static extern bool SetWindowPlacement(IntPtr hWnd, ref WINDOWPLACEMENT placement);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern bool SetWindowPos(IntPtr hWnd, IntPtr insertAfter, int x, int y, int width, int height, uint flags);

    [DllImport("user32.dll")]
    public static extern bool IsWindowVisible(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern bool IsZoomed(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern bool ShowWindow(IntPtr hWnd, int command);

    public static bool MoveWindowNoActivate(IntPtr hWnd, RECT rect) {
        // SWP_NOZORDER | SWP_NOACTIVATE | SWP_NOOWNERZORDER. Deliberately no
        // SWP_SHOWWINDOW: a hidden shell window must stay hidden until the
        // shell itself shows it, otherwise startup flashes a half-built window.
        return SetWindowPos(hWnd, IntPtr.Zero, rect.Left, rect.Top, rect.Right - rect.Left, rect.Bottom - rect.Top, 0x0004 | 0x0010 | 0x0200);
    }

    public static IntPtr FindMainWindow(int processId) {
        IntPtr best = IntPtr.Zero;
        long bestArea = 0;
        EnumWindows(delegate(IntPtr hWnd, IntPtr lParam) {
            uint ownerProcessId;
            GetWindowThreadProcessId(hWnd, out ownerProcessId);
            if (ownerProcessId != (uint)processId) return true;
            StringBuilder className = new StringBuilder(256);
            GetClassName(hWnd, className, className.Capacity);
            if (className.ToString() != "Chrome_WidgetWin_1") return true;
            if (GetWindow(hWnd, 4) != IntPtr.Zero) return true;

            long extendedStyle = GetWindowLongPtr(hWnd, -20).ToInt64();
            if ((extendedStyle & 0x80) != 0) return true;

            RECT rect;
            if (!GetWindowRect(hWnd, out rect)) return true;
            long width = rect.Right - rect.Left;
            long height = rect.Bottom - rect.Top;
            // A minimized window's GetWindowRect is the icon rectangle; use its
            // normal placement so quitting from the tray still records real bounds.
            if (width < 520 || height < 600) {
                WINDOWPLACEMENT placement = new WINDOWPLACEMENT();
                placement.length = Marshal.SizeOf(typeof(WINDOWPLACEMENT));
                if (GetWindowPlacement(hWnd, ref placement)) {
                    width = placement.rcNormalPosition.Right - placement.rcNormalPosition.Left;
                    height = placement.rcNormalPosition.Bottom - placement.rcNormalPosition.Top;
                }
            }
            if (width < 520 || height < 600) return true;
            long area = width * height;
            if (area > bestArea) {
                best = hWnd;
                bestArea = area;
            }
            return true;
        }, IntPtr.Zero);
        return best;
    }
}
'@

Add-Type -TypeDefinition $code -Language CSharp

$LogPath = Join-Path (Split-Path -Parent $StatePath) "window.log"
function Write-WindowLog([string]$message) {
    try {
        $directory = Split-Path -Parent $LogPath
        New-Item -ItemType Directory -Force -Path $directory | Out-Null
        Add-Content -LiteralPath $LogPath -Value ("{0:o} {1}" -f (Get-Date), $message) -Encoding ASCII
    } catch {
    }
}

function Read-StateDocument {
    if (-not (Test-Path -LiteralPath $StatePath)) { return $null }
    try { return Get-Content -Raw -LiteralPath $StatePath | ConvertFrom-Json } catch { return $null }
}

function Test-RememberWindow {
    $document = Read-StateDocument
    if ($null -eq $document) { return $true }
    if ($null -eq $document.rememberWindow) { return $true }
    return [bool]$document.rememberWindow
}

function Enter-StateLock {
    $directory = Split-Path -Parent $StatePath
    New-Item -ItemType Directory -Force -Path $directory | Out-Null
    $lock = "$StatePath.lock"
    for ($attempt = 0; $attempt -lt 200; $attempt++) {
        try {
            New-Item -ItemType Directory -Path $lock -ErrorAction Stop | Out-Null
            return $true
        } catch {
            try {
                $item = Get-Item -LiteralPath $lock -ErrorAction Stop
                if (((Get-Date) - $item.LastWriteTime).TotalSeconds -gt 10) {
                    Remove-Item -LiteralPath $lock -Recurse -Force -ErrorAction SilentlyContinue
                }
            } catch {
            }
            Start-Sleep -Milliseconds 50
        }
    }
    return $false
}

function Exit-StateLock {
    Remove-Item -LiteralPath "$StatePath.lock" -Recurse -Force -ErrorAction SilentlyContinue
}

function Read-WindowState {
    $document = Read-StateDocument
    if ($null -eq $document -or $null -eq $document.window) { return $null }
    $bounds = $document.window
    try {
        $state = [pscustomobject]@{
            left      = [int]$bounds.left
            top       = [int]$bounds.top
            width     = [int]$bounds.width
            height    = [int]$bounds.height
            maximized = [bool]$bounds.maximized
        }
    } catch {
        return $null
    }
    if ($state.width -lt 520 -or $state.height -lt 600) { return $null }
    return $state
}

function Write-WindowState($state) {
    if (-not (Enter-StateLock)) {
        Write-WindowLog 'state lock timeout; window placement not saved'
        return
    }
    try {
        $document = Read-StateDocument
        if ($null -eq $document -or $document -isnot [pscustomobject]) { $document = [pscustomobject]@{} }
        if ($null -eq $document.rememberWindow) {
            $document | Add-Member -NotePropertyName rememberWindow -NotePropertyValue $true -Force
        }
        $bounds = [pscustomobject]@{
            left      = [int]$state.left
            top       = [int]$state.top
            width     = [int]$state.width
            height    = [int]$state.height
            maximized = [bool]$state.maximized
        }
        $document | Add-Member -NotePropertyName window -NotePropertyValue $bounds -Force
        $json = $document | ConvertTo-Json -Depth 10
        $temporary = "$StatePath.tmp-$PID"
        [System.IO.File]::WriteAllText($temporary, $json, (New-Object System.Text.UTF8Encoding($false)))
        Move-Item -LiteralPath $temporary -Destination $StatePath -Force
    } finally {
        Exit-StateLock
    }
}

function Get-WindowPlacement([IntPtr]$window) {
    $placement = New-Object DshWindowState+WINDOWPLACEMENT
    $placement.length = [Runtime.InteropServices.Marshal]::SizeOf([type][DshWindowState+WINDOWPLACEMENT])
    if (-not [DshWindowState]::GetWindowPlacement($window, [ref]$placement)) { return $null }
    $rect = $placement.rcNormalPosition
    return [pscustomobject]@{
        left      = [int]$rect.Left
        top       = [int]$rect.Top
        width     = [int]($rect.Right - $rect.Left)
        height    = [int]($rect.Bottom - $rect.Top)
        maximized = [bool]($placement.showCmd -eq 3)
    }
}

function Test-SamePlacement($first, $second) {
    if ($null -eq $first -or $null -eq $second) { return $false }
    return (
        [int]$first.left -eq [int]$second.left -and
        [int]$first.top -eq [int]$second.top -and
        [int]$first.width -eq [int]$second.width -and
        [int]$first.height -eq [int]$second.height -and
        [bool]$first.maximized -eq [bool]$second.maximized
    )
}

$script:PendingMaximize = $false

function Set-WindowPlacement([IntPtr]$window, $state) {
    $width = [int]$state.width
    $height = [int]$state.height
    if ($width -lt 520) { $width = 520 }
    if ($height -lt 600) { $height = 600 }
    $left = [int]$state.left
    $top = [int]$state.top

    $wanted = New-Object System.Drawing.Rectangle($left, $top, $width, $height)
    $targetScreen = $null
    $bestArea = 0
    foreach ($screen in [System.Windows.Forms.Screen]::AllScreens) {
        $overlap = [System.Drawing.Rectangle]::Intersect($wanted, $screen.WorkingArea)
        if ($overlap.Width -le 0 -or $overlap.Height -le 0) { continue }
        $area = $overlap.Width * $overlap.Height
        if ($area -gt $bestArea) {
            $bestArea = $area
            $targetScreen = $screen
        }
    }
    if ($null -eq $targetScreen) {
        $targetScreen = [System.Windows.Forms.Screen]::PrimaryScreen
        $work = $targetScreen.WorkingArea
        $left = [int]($work.Left + ($work.Width - $width) / 2)
        $top = [int]($work.Top + ($work.Height - $height) / 2)
    }
    $work = $targetScreen.WorkingArea
    if ($width -gt $work.Width) { $width = $work.Width }
    if ($height -gt $work.Height) { $height = $work.Height }

    $normal = New-Object DshWindowState+RECT
    $normal.Left = $left
    $normal.Top = $top
    $normal.Right = $left + $width
    $normal.Bottom = $top + $height

    # SetWindowPos without SWP_SHOWWINDOW: never reveal a window that the
    # shell created hidden (that premature show was the startup flash).
    if (-not [bool]$state.maximized -and [DshWindowState]::IsZoomed($window) -and [DshWindowState]::IsWindowVisible($window)) {
        [void][DshWindowState]::ShowWindow($window, 9)
    }
    [void][DshWindowState]::MoveWindowNoActivate($window, $normal)
    $script:PendingMaximize = $false
    if ([bool]$state.maximized) {
        if ([DshWindowState]::IsWindowVisible($window)) {
            [void][DshWindowState]::ShowWindow($window, 3)
        } else {
            $script:PendingMaximize = $true
        }
    }
}

if ($Mode -eq 'watch') {
    # 300ms keeps the in-memory placement within a third of a second of the
    # window without measurable CPU cost; this process, not the Host exit hook,
    # performs the final write, so the sampling has to stay this tight.
    $PollMilliseconds = 300
    $mutex = New-Object System.Threading.Mutex($false, 'Local\dsh-settings-plus-window-watch')
    # A session started right after quitting can meet the previous watcher,
    # which lives on until its own Host disappears. Wait it out instead of
    # leaving the new session without any placement persistence.
    $owned = $mutex.WaitOne(0)
    $mutexDeadline = (Get-Date).AddSeconds(5)
    while (-not $owned -and (Get-Date) -lt $mutexDeadline) {
        Start-Sleep -Milliseconds 200
        $owned = $mutex.WaitOne(0)
    }
    if (-not $owned) {
        Write-WindowLog 'watch already running'
        $mutex.Dispose()
        exit 0
    }
    try {
        Write-WindowLog "watch started mainPid=$MainPid state=$StatePath"
        if (-not (Test-RememberWindow)) {
            Write-WindowLog 'watch skipped: rememberWindow=false'
            exit 0
        }
        $last = $null
        $applied = $false
        $saveOnExit = $false
        while ($true) {
            $process = Get-Process -Id $MainPid -ErrorAction SilentlyContinue
            if ($null -eq $process) {
                $saveOnExit = $true
                Write-WindowLog 'main process exited'
                break
            }
            if (-not (Test-RememberWindow)) {
                Write-WindowLog 'watch stopped: rememberWindow=false'
                break
            }
            $window = [DshWindowState]::FindMainWindow($MainPid)
            if ($window -eq [IntPtr]::Zero) {
                Start-Sleep -Milliseconds $PollMilliseconds
                continue
            }
            if (-not $applied) {
                $saved = Read-WindowState
                if ($null -ne $saved -and [int]$saved.width -ge 520 -and [int]$saved.height -ge 600) {
                    # The Host already restored synchronously before the shell
                    # showed the window; only apply when something changed in
                    # between (a failed restore, or a move during startup).
                    $current = Get-WindowPlacement $window
                    if (-not (Test-SamePlacement $saved $current)) {
                        Set-WindowPlacement $window $saved
                        Write-WindowLog ("restored left={0} top={1} width={2} height={3} maximized={4}" -f $saved.left, $saved.top, $saved.width, $saved.height, $saved.maximized)
                    }
                    $last = $saved
                }
                $applied = $true
            }
            if ($script:PendingMaximize) {
                if ([DshWindowState]::IsWindowVisible($window)) {
                    [void][DshWindowState]::ShowWindow($window, 3)
                    $script:PendingMaximize = $false
                    Write-WindowLog 'maximized after show'
                } else {
                    Start-Sleep -Milliseconds $PollMilliseconds
                    continue
                }
            }
            $current = Get-WindowPlacement $window
            if ($null -ne $current -and $current.width -ge 520 -and $current.height -ge 600 -and -not (Test-SamePlacement $last $current)) {
                Write-WindowState $current
                Write-WindowLog ("saved left={0} top={1} width={2} height={3} maximized={4}" -f $current.left, $current.top, $current.width, $current.height, $current.maximized)
                $last = $current
            }
            Start-Sleep -Milliseconds $PollMilliseconds
        }
    } finally {
        # Best-effort last write. The app usually tears this process down with
        # the Host, so the per-change save above is what persists the placement
        # in practice; this covers a watcher that outlives its Host until
        # 'main process exited' is observed here.
        if ($saveOnExit -and $null -ne $last) {
            Write-WindowState $last
            Write-WindowLog ("final save left={0} top={1} width={2} height={3} maximized={4}" -f $last.left, $last.top, $last.width, $last.height, $last.maximized)
        }
        $mutex.ReleaseMutex()
        $mutex.Dispose()
    }
    exit 0
}

if ($Mode -eq 'restore') {
    $mutex = New-Object System.Threading.Mutex($false, 'Local\dsh-settings-plus-window-state')
    if (-not $mutex.WaitOne(0)) { exit 0 }
    try {
        if (-not (Test-RememberWindow)) { Write-WindowLog 'restore skipped: rememberWindow=false'; exit 0 }
        $state = Read-WindowState
        if ($null -eq $state) { Write-WindowLog 'restore skipped: no window bounds'; exit 0 }
        $deadline = (Get-Date).AddSeconds(20)
        $window = [IntPtr]::Zero
        do {
            $window = [DshWindowState]::FindMainWindow($MainPid)
            if ($window -ne [IntPtr]::Zero) { break }
            Start-Sleep -Milliseconds 250
        } while ((Get-Date) -lt $deadline)
        if ($window -eq [IntPtr]::Zero) { exit 0 }
        Set-WindowPlacement $window $state
    } finally {
        $mutex.ReleaseMutex()
        $mutex.Dispose()
    }
    exit 0
}

if ($Mode -eq 'save') {
    if (-not (Test-RememberWindow)) { Write-WindowLog 'save skipped: rememberWindow=false'; exit 0 }
    $window = [DshWindowState]::FindMainWindow($MainPid)
    if ($window -eq [IntPtr]::Zero) { exit 0 }
    $state = Get-WindowPlacement $window
    if ($null -ne $state -and $state.width -ge 520 -and $state.height -ge 600) {
        Write-WindowState $state
    }
    exit 0
}
