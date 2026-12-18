pub trait FeePolicy {
    fn fee(&self, amount: u64) -> u64;
}

pub struct FlatFee(pub u64);

impl FeePolicy for FlatFee {
    fn fee(&self, _: u64) -> u64 { self.0 }
}

pub fn calculate_total<P: FeePolicy>(policy: &P, amount: u64) -> Option<u64> {
    amount.checked_add(policy.fee(amount))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn adds_flat_fee() {
        assert_eq!(calculate_total(&FlatFee(5), 100), Some(105));
    }

    #[test]
    fn rejects_overflow() {
        assert_eq!(calculate_total(&FlatFee(1), u64::MAX), None);
    }
}
