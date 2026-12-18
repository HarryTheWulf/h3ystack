use std::fs;

use laravel::console::{Console, command};
use typegen::{Manifest, Typegen};

/// Generate the TypeScript types for Inertia page props.
#[command("typegen:generate")]
async fn generate(
    /// Fail instead of writing when the generated files are out of date.
    #[arg(long)]
    check: bool,
    console: &mut Console,
) -> laravel::Result<()> {
    // Typegen's provider targets Laravel Rust 0.1. The manifest and generators are independent.
    let manifest = Manifest::build([], "");
    let generated = Typegen::new()
        .without("routes")
        .without("broadcast")
        .generate(&manifest)?;
    let root = laravel::config()
        .app
        .base_path
        .join("resources/js/generated");
    let mut stale = Vec::new();

    for file in generated.files {
        let path = root.join(&file.path);
        if fs::read_to_string(&path).is_ok_and(|current| current == file.source) {
            continue;
        }
        if check {
            stale.push(file.path);
        } else {
            if let Some(parent) = path.parent() {
                fs::create_dir_all(parent)?;
            }
            fs::write(&path, file.source)?;
        }
    }

    if !stale.is_empty() {
        return Err(laravel::Error::msg(format!(
            "TypeScript is out of date: {}. Run typegen:generate.",
            stale.join(", ")
        )));
    }

    console.success("The TypeScript is up to date.");
    Ok(())
}
