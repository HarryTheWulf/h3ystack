use laravel::inertia::{self, Page};
use schemars::JsonSchema;
use serde::Serialize;

#[derive(Serialize, JsonSchema, typegen::Page)]
#[page("Home")]
pub struct HomeProps {
    name: String,
}

pub async fn show() -> Page {
    inertia::render(
        <HomeProps as typegen::Page>::COMPONENT,
        HomeProps {
            name: laravel::config().app.name.clone(),
        },
    )
}
