#[allow(dead_code)]
mod tables;
use tables::{table, TableId};
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn classify(id: usize, fahrenheit: f64) -> u32 {
    table(TableId::ALL[id]).classify(fahrenheit).band_index
}
