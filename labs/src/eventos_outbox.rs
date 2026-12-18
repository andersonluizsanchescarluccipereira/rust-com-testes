use std::collections::HashSet;

#[derive(Default)]
pub struct Projection {
    seen: HashSet<String>,
    total: u64,
}

impl Projection {
    pub fn apply(&mut self, event_id: &str, amount: u64) -> Option<u64> {
        if self.seen.contains(event_id) { return Some(self.total); }
        let next = self.total.checked_add(amount)?;
        self.seen.insert(event_id.to_owned());
        self.total = next;
        Some(next)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn duplicates_do_not_inflate_projection() {
        let mut state = Projection::default();
        assert_eq!(state.apply("e1", 10), Some(10));
        assert_eq!(state.apply("e1", 10), Some(10));
        assert_eq!(state.apply("e2", 20), Some(30));
    }
}
