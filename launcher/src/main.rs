
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::{
    path::PathBuf,
    process::Command,
};

use winreg::{
    RegKey,
    enums::{HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE},
};

use windows::{
    Win32::{
        Foundation::{HINSTANCE, HWND, LPARAM, LRESULT, WPARAM},
        Graphics::Gdi::{DEFAULT_GUI_FONT, GetStockObject},
        System::LibraryLoader::GetModuleHandleW,
        UI::{
            Shell::ShellExecuteW,
            WindowsAndMessaging::{
                CS_HREDRAW, CS_VREDRAW, CreateWindowExW, DefWindowProcW,
                DispatchMessageW, GetMessageW, GetSystemMetrics, MSG,
                PostQuitMessage, RegisterClassW, SM_CXSCREEN,
                SM_CYSCREEN, SW_SHOW, SendMessageW, SetWindowTextW,
                ShowWindow, TranslateMessage, WINDOW_EX_STYLE, WINDOW_STYLE,
                WM_DESTROY, WM_SETFONT, WNDCLASSW, WS_CAPTION,
                WS_CHILD, WS_MINIMIZEBOX, WS_OVERLAPPED, WS_SYSMENU,
                WS_VISIBLE,
            },
        },
    },
    core::{w, PCWSTR},
};

const WINDOW_WIDTH: i32 = 500;
const WINDOW_HEIGHT: i32 = 260;

const WEBVIEW2_GUID: &str =
    "{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}";

fn has_webview2(root: &RegKey, path: &str) -> bool {
    let Ok(key) = root.open_subkey(path) else {
        return false;
    };

    let Ok(version) = key.get_value::<String, _>("pv") else {
        return false;
    };

    let Ok(location) = key.get_value::<String, _>("location") else {
        return false;
    };

    let parts: Result<Vec<u64>, _> =
        version.split('.').map(str::parse).collect();

    let valid_version = matches!(
        parts,
        Ok(ref parts) if parts.len() == 4 && parts.iter().any(|&n| n > 0)
    );

    if !valid_version {
        return false;
    }

    let runtime_path = PathBuf::from(location)
        .join(&version)
        .join("msedgewebview2.exe");

    runtime_path.is_file()
}

fn check_webview2() -> bool {
    let machine = RegKey::predef(HKEY_LOCAL_MACHINE);
    let user = RegKey::predef(HKEY_CURRENT_USER);

    let machine_path = format!(
        r"SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{}",
        WEBVIEW2_GUID
    );

    let user_path = format!(
        r"Software\Microsoft\EdgeUpdate\Clients\{}",
        WEBVIEW2_GUID
    );

    has_webview2(&machine, &machine_path)
        || has_webview2(&user, &user_path)
}

fn open_webview2_download_page() {
    unsafe {
        let _ = ShellExecuteW(
            None,
            w!("open"),
            w!("https://developer.microsoft.com/en-us/microsoft-edge/webview2/"),
            PCWSTR::null(),
            PCWSTR::null(),
            SW_SHOW,
        );
    }
}

fn launch_daily_workspace() -> Result<(), String> {
    let launcher_path = std::env::current_exe()
        .map_err(|e| format!("無法取得 Launcher 路徑：{e}"))?;

    let directory = launcher_path
        .parent()
        .ok_or("無法取得 Launcher 所在資料夾")?;

    let app_path = directory.join("Daily Workspace.exe");

    if !app_path.is_file() {
        return Err(format!(
            "找不到 Daily Workspace.exe：{}",
            app_path.display()
        ));
    }

    Command::new(&app_path)
        .spawn()
        .map_err(|e| format!("無法啟動 Daily Workspace：{e}"))?;

    Ok(())
}

unsafe extern "system" fn window_proc(
    hwnd: HWND,
    msg: u32,
    wparam: WPARAM,
    lparam: LPARAM,
) -> LRESULT {
    match msg {
        WM_DESTROY => {
            unsafe {
                PostQuitMessage(0);
            }
            LRESULT(0)
        }
        _ => unsafe {
            DefWindowProcW(hwnd, msg, wparam, lparam)
        },
    }
}

fn main() -> windows::core::Result<()> {
    unsafe {
        let module = GetModuleHandleW(None)?;
        let instance = HINSTANCE(module.0);

        let class_name = w!("DailyWorkspaceLauncher");

        let window_class = WNDCLASSW {
            style: CS_HREDRAW | CS_VREDRAW,
            lpfnWndProc: Some(window_proc),
            hInstance: instance,
            lpszClassName: class_name,
            ..Default::default()
        };

        RegisterClassW(&window_class);

        let screen_width = GetSystemMetrics(SM_CXSCREEN);
        let screen_height = GetSystemMetrics(SM_CYSCREEN);

        let x = (screen_width - WINDOW_WIDTH) / 2;
        let y = (screen_height - WINDOW_HEIGHT) / 2;

        let hwnd = CreateWindowExW(
            WINDOW_EX_STYLE(0),
            class_name,
            w!("Daily Workspace"),
            WINDOW_STYLE(
                WS_OVERLAPPED.0
                    | WS_CAPTION.0
                    | WS_SYSMENU.0
                    | WS_MINIMIZEBOX.0,
            ),
            x,
            y,
            WINDOW_WIDTH,
            WINDOW_HEIGHT,
            None,
            None,
            Some(instance),
            None,
        )?;

        let font = GetStockObject(DEFAULT_GUI_FONT);

        let status_label = CreateWindowExW(
            WINDOW_EX_STYLE(0),
            w!("STATIC"),
            w!("正在檢查 WebView2 Runtime..."),
            WS_CHILD | WS_VISIBLE,
            24, 35, 440, 28,
            Some(hwnd),
            None,
            Some(instance),
            None,
        )?;

        SendMessageW(
            status_label,
            WM_SETFONT,
            Some(WPARAM(font.0 as usize)),
            Some(LPARAM(1)),
        );

        let description_label = CreateWindowExW(
            WINDOW_EX_STYLE(0),
            w!("STATIC"),
            w!("請稍候，正在確認系統執行環境。"),
            WS_CHILD | WS_VISIBLE,
            24, 75, 440, 120,
            Some(hwnd),
            None,
            Some(instance),
            None,
        )?;

        SendMessageW(
            description_label,
            WM_SETFONT,
            Some(WPARAM(font.0 as usize)),
            Some(LPARAM(1)),
        );

        let _ = ShowWindow(hwnd, SW_SHOW);

        let result = (|| -> Result<(), String> {
            if !check_webview2() {
                SetWindowTextW(
                    status_label,
                    w!("尚未安裝 WebView2 Runtime"),
                )
                .map_err(|e| e.to_string())?;

                SetWindowTextW(
                    description_label,
                    w!("已為你開啟 Microsoft 官方下載頁面。\n請下載並安裝 Evergreen Standalone Installer，完成後重新啟動本程式。"),
                )
                .map_err(|e| e.to_string())?;

                open_webview2_download_page();

                return Ok(());
            }

            SetWindowTextW(
                status_label,
                w!("正在啟動 Daily Workspace..."),
            )
            .map_err(|e| e.to_string())?;

            SetWindowTextW(
                description_label,
                w!("WebView2 Runtime 已確認，正在啟動主程式。"),
            )
            .map_err(|e| e.to_string())?;

            launch_daily_workspace()?;

            SetWindowTextW(
                status_label,
                w!("Daily Workspace 已成功啟動！"),
            )
            .map_err(|e| e.to_string())?;

            SetWindowTextW(
                description_label,
                w!("首次啟動已完成。\n請確認主程式正常開啟後，即可刪除 Launcher.exe。\n之後直接使用 Daily Workspace.exe 即可。"),
            )
            .map_err(|e| e.to_string())?;

            Ok(())
        })();

        if let Err(error) = result {
            let message = format!("執行失敗：{error}");
            let wide_message: Vec<u16> =
                message.encode_utf16().chain(Some(0)).collect();

            SetWindowTextW(
                status_label,
                w!("無法啟動 Daily Workspace"),
            )?;

            SetWindowTextW(
                description_label,
                PCWSTR(wide_message.as_ptr()),
            )?;
        }

        let mut msg = MSG::default();

        while GetMessageW(&mut msg, None, 0, 0).as_bool() {
            let _ = TranslateMessage(&msg);
            DispatchMessageW(&msg);
        }
    }

    Ok(())
}
