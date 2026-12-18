mod migrate;
mod typegen;

use std::process::ExitCode;

use laravel::Application;
use laravel::console::{Console, clap, command};

pub fn run() -> ExitCode {
    crate::configure().run()
}

/// Apply pending migrations, then serve the application.
#[derive(clap::Parser)]
#[command(name = "serve")]
pub struct Serve {
    /// Override the address in the server configuration.
    #[arg(long)]
    host: Option<String>,
    /// Override the port in the server configuration.
    #[arg(long)]
    port: Option<u16>,
}

#[command(long_running)]
impl Serve {
    async fn handle(self, app: &Application, console: &mut Console) -> laravel::Result<()> {
        migrate::run(console).await?;
        let host = self.host.as_deref().unwrap_or(&app.config().server.host);
        let port = self.port.unwrap_or(app.config().server.port);
        app.clone().serve((host, port)).await?;
        Ok(())
    }
}
