#[derive(Debug, PartialEq, Eq)]
pub struct Money(u64);

impl Money {
    pub fn new(cents: u64) -> Result<Self, &'static str> {
        if cents == 0 { Err("amount must be positive") }
        else { Ok(Self(cents)) }
    }

    pub fn cents(&self) -> u64 {
        self.0
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accepts_positive_amount() {
        assert_eq!(Money::new(150).unwrap().cents(), 150);
    }

    #[test]
    fn rejects_zero() {
        assert_eq!(Money::new(0), Err("amount must be positive"));
    }
}
