#[derive(Debug, PartialEq, Eq)]
pub enum ReserveError { Unavailable, Rejected }

pub trait Ledger {
    fn reserve(&mut self, cents: u64) -> Result<(), ReserveError>;
}

pub fn reserve_funds<L: Ledger>(ledger: &mut L, cents: u64) -> Result<(), ReserveError> {
    if cents == 0 { return Err(ReserveError::Rejected); }
    ledger.reserve(cents)
}

#[cfg(test)]
mod tests {
    use super::*;

    struct MemoryLedger(u64);
    impl Ledger for MemoryLedger {
        fn reserve(&mut self, cents: u64) -> Result<(), ReserveError> {
            self.0 = self.0.checked_sub(cents).ok_or(ReserveError::Rejected)?;
            Ok(())
        }
    }

    #[test]
    fn reserves_only_available_funds() {
        let mut ledger = MemoryLedger(150);
        assert_eq!(reserve_funds(&mut ledger, 100), Ok(()));
        assert_eq!(reserve_funds(&mut ledger, 51), Err(ReserveError::Rejected));
        assert_eq!(ledger.0, 50);
    }
}
