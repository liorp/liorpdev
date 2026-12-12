pub mod measure;
pub mod rational;

use measure::{Kind, Measure, Operation};
use rational::Rational;
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn calculate(
    op: char,
    ak: u8,
    an: i64,
    ad: i64,
    bk: u8,
    bn: i64,
    bd: i64,
) -> Result<Vec<i64>, JsError> {
    let operand = |kind: u8, num, den| -> Result<Measure, JsError> {
        Ok(Measure {
            kind: Kind::try_from(kind).map_err(|e| JsError::new(&e))?,
            value: Rational::new(num, den)?,
        })
    };
    let operation = match op {
        '+' => Operation::Add,
        '−' => Operation::Subtract,
        '×' => Operation::Multiply,
        '÷' => Operation::Divide,
        _ => return Err(JsError::new("Check the operation.")),
    };
    let result = operation.apply(operand(ak, an, ad)?, operand(bk, bn, bd)?)?;
    Ok(vec![
        i64::from(u8::from(result.kind)),
        result.value.num,
        result.value.den,
    ])
}
