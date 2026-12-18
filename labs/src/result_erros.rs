#[derive(Debug, PartialEq, Eq)]
pub enum TransferError {
    ZeroAmount,
    InsufficientFunds,
}

pub fn withdraw(balance: &mut u64, amount: u64) -> Result<(), TransferError> {
    if amount == 0 {
        return Err(TransferError::ZeroAmount);
    }
    *balance = balance.checked_sub(amount)
        .ok_or(TransferError::InsufficientFunds)?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn insufficient_preserves_balance() {
        let mut balance = 100;
        assert_eq!(withdraw(&mut balance, 101), Err(TransferError::InsufficientFunds));
        assert_eq!(balance, 100);
    }

    #[test]
    fn accepts_valid_amount() {
        let mut balance = 100;
        assert_eq!(withdraw(&mut balance, 40), Ok(()));
        assert_eq!(balance, 60);
    }
}
