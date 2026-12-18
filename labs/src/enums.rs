#[derive(Debug, PartialEq, Eq)]
pub enum Payment {
    Pending,
    Paid { reference: String },
    Rejected { reason: String },
}

pub fn is_terminal(payment: &Payment) -> bool {
    matches!(payment, Payment::Paid { .. } | Payment::Rejected { .. })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn terminal_states() {
        assert!(!is_terminal(&Payment::Pending));
        assert!(is_terminal(&Payment::Paid { reference: "p1".into() }));
        assert!(is_terminal(&Payment::Rejected { reason: "limit".into() }));
    }
}
