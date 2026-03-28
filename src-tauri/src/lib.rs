use std::sync::Mutex;
use tauri::Manager;

const BACKEND_PORT: u16 = 8765;

struct SidecarState {
    child: Mutex<Option<std::process::Child>>,
}

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

fn python_cmd() -> &'static str {
    if cfg!(target_os = "windows") {
        "python"
    } else {
        "python3"
    }
}

fn spawn_backend() -> Option<std::process::Child> {
    // CARGO_MANIFEST_DIR is src-tauri/ at compile time — go up one level to project root
    let project_root = std::path::Path::new(env!("CARGO_MANIFEST_DIR"))
        .parent()
        .expect("src-tauri must have a parent directory");
    let backend_dir = project_root.join("backend");

    let venv_python = if cfg!(target_os = "windows") {
        backend_dir.join(".venv/Scripts/python.exe")
    } else {
        backend_dir.join(".venv/bin/python")
    };

    let python = if venv_python.exists() {
        venv_python.to_string_lossy().to_string()
    } else {
        python_cmd().to_string()
    };

    match std::process::Command::new(&python)
        .args([
            "-m",
            "uvicorn",
            "main:app",
            "--host",
            "127.0.0.1",
            "--port",
            &BACKEND_PORT.to_string(),
        ])
        .current_dir(&backend_dir)
        .spawn()
    {
        Ok(child) => {
            println!("FastAPI backend started on port {BACKEND_PORT}");
            Some(child)
        }
        Err(e) => {
            eprintln!("Failed to start FastAPI backend: {e}");
            None
        }
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .setup(|app| {
            println!("Tauri setup: starting...");
            let child = spawn_backend();
            app.manage(SidecarState {
                child: Mutex::new(child),
            });
            println!("Tauri setup: complete");
            Ok(())
        })
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::Destroyed = event {
                if let Some(state) = window.try_state::<SidecarState>() {
                    if let Ok(mut guard) = state.child.lock() {
                        if let Some(ref mut process) = *guard {
                            let _ = process.kill();
                            println!("FastAPI backend stopped");
                        }
                    }
                }
            }
        })
        .invoke_handler(tauri::generate_handler![greet])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_greet() {
        assert_eq!(greet("AnyDash"), "Hello, AnyDash! You've been greeted from Rust!");
    }
}
