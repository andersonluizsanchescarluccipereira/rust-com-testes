use std::collections::HashMap;

#[derive(Debug, PartialEq, Eq)]
pub enum Error { Conflict, InvalidAmount }

#[derive(Default)]
pub struct Payments {
    accepted: HashMap<String, u64>,
}

impl Payments {
    pub fn submit(&mut self, key: &str, amount: u64) -> Result<u64, Error> {
        if amount == 0 || key.is_empty() { return Err(Error::InvalidAmount); }
        if let Some(&previous) = self.accepted.get(key) {
            return if previous == amount { Ok(previous) } else { Err(Error::Conflict) };
        }
        self.accepted.insert(key.to_owned(), amount);
        Ok(amount)
    }

    pub fn count(&self) -> usize {
        self.accepted.len()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn repeated_request_does_not_duplicate_effect() {
        let mut payments = Payments::default();
        assert_eq!(payments.submit("key-1", 100), Ok(100));
        assert_eq!(payments.submit("key-1", 100), Ok(100));
        assert_eq!(payments.count(), 1);
        assert_eq!(payments.submit("key-1", 200), Err(Error::Conflict));
    }
}
