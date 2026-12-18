use laravel::routing::Router;

use crate::http::handlers::home;
// @toggle-begin s3
use crate::http::handlers::storage;
// @toggle-end s3

pub fn routes(route: &mut Router) {
    route.get("/", home::show);
    // @toggle-begin s3
    route.post("/examples/storage", storage::round_trip);
    // @toggle-end s3
}
