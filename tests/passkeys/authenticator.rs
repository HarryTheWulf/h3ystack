// toggle:passkeys:file
use std::collections::BTreeMap;

use base64::{Engine, engine::general_purpose::URL_SAFE_NO_PAD};
use p256::ecdsa::{Signature, SigningKey, signature::Signer};
use serde_cbor_2::Value as Cbor;
use serde_json::{Value, json};
use sha2::{Digest, Sha256};

pub struct Authenticator {
    key: SigningKey,
    user_handle: String,
}

const CREDENTIAL_ID: [u8; 16] = [1; 16];

impl Default for Authenticator {
    fn default() -> Self {
        Self {
            key: SigningKey::from_bytes(&[1; 32].into()).expect("valid test key"),
            user_handle: String::new(),
        }
    }
}

impl Authenticator {
    pub fn register(&mut self, options: &Value) -> Value {
        self.user_handle = options["user"]["id"]
            .as_str()
            .expect("a user handle")
            .to_owned();
        let client_data = client_data("webauthn.create", options);
        let point = self.key.verifying_key().to_sec1_point(false);
        let cose_key = Cbor::Map(BTreeMap::from([
            (Cbor::Integer(1), Cbor::Integer(2)),
            (Cbor::Integer(3), Cbor::Integer(-7)),
            (Cbor::Integer(-1), Cbor::Integer(1)),
            (Cbor::Integer(-2), Cbor::Bytes(point.x().unwrap().to_vec())),
            (Cbor::Integer(-3), Cbor::Bytes(point.y().unwrap().to_vec())),
        ]));
        let mut data = authenticator_data(&options["rp"]["id"], 0x45, 0);
        data.extend_from_slice(&[0; 16]);
        data.extend_from_slice(&16_u16.to_be_bytes());
        data.extend_from_slice(&CREDENTIAL_ID);
        data.extend(serde_cbor_2::to_vec(&cose_key).expect("serialisable COSE key"));
        let attestation = Cbor::Map(BTreeMap::from([
            (Cbor::Text("fmt".into()), Cbor::Text("none".into())),
            (Cbor::Text("attStmt".into()), Cbor::Map(BTreeMap::new())),
            (Cbor::Text("authData".into()), Cbor::Bytes(data)),
        ]));
        credential(json!({
            "clientDataJSON": encode(client_data),
            "attestationObject": encode(serde_cbor_2::to_vec(&attestation).expect("serialisable attestation")),
            "transports": ["internal"],
        }))
    }

    pub fn sign(&self, options: &Value) -> Value {
        let client_data = client_data("webauthn.get", options);
        let data = authenticator_data(&options["rpId"], 0x05, 1);
        let mut signed = data.clone();
        signed.extend_from_slice(&Sha256::digest(client_data.as_bytes()));
        let signature: Signature = self.key.sign(&signed);
        credential(json!({
            "clientDataJSON": encode(client_data),
            "authenticatorData": encode(data),
            "signature": encode(signature.to_der().as_bytes()),
            "userHandle": self.user_handle,
        }))
    }
}

fn credential(response: Value) -> Value {
    let id = encode(CREDENTIAL_ID);
    json!({
        "id": id,
        "rawId": id,
        "type": "public-key",
        "response": response,
        "clientExtensionResults": {},
        "authenticatorAttachment": "platform",
    })
}

fn client_data(kind: &str, options: &Value) -> String {
    json!({
        "type": kind,
        "challenge": options["challenge"],
        "origin": laravel::config().app.url,
        "crossOrigin": false,
    })
    .to_string()
}

fn authenticator_data(rp_id: &Value, flags: u8, count: u32) -> Vec<u8> {
    let mut data = Sha256::digest(rp_id.as_str().expect("a relying party ID")).to_vec();
    data.push(flags);
    data.extend_from_slice(&count.to_be_bytes());
    data
}

fn encode(bytes: impl AsRef<[u8]>) -> String {
    URL_SAFE_NO_PAD.encode(bytes)
}
