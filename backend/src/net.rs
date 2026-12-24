//! Listener address resolution.

use std::net::SocketAddr;

use anyhow::{Context, Result};

/// Parses the `BIND_ADDR` value and the port into a socket address.
pub fn bind_address(bind: &str, port: u16) -> Result<SocketAddr> {
    format!("{bind}:{port}")
        .parse()
        .with_context(|| format!("BIND_ADDR must be an IP address, got {bind}"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_the_wildcard_and_loopback() {
        assert_eq!(
            bind_address("0.0.0.0", 8080).unwrap().to_string(),
            "0.0.0.0:8080"
        );
        assert_eq!(
            bind_address("127.0.0.1", 8099).unwrap().to_string(),
            "127.0.0.1:8099"
        );
    }

    #[test]
    fn rejects_a_hostname() {
        let error = bind_address("localhost", 8080).unwrap_err().to_string();
        assert!(error.contains("BIND_ADDR"), "{error}");
    }
}
