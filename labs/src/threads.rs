use std::thread;

pub fn parallel_sum(numbers: Vec<i32>) -> i64 {
    let worker = thread::spawn(move || {
        numbers.into_iter().map(i64::from).sum::<i64>()
    });
    worker.join().expect("worker panicked")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn sums_values() {
        assert_eq!(parallel_sum(vec![1, 2, 3]), 6);
    }

    #[test]
    fn empty() {
        assert_eq!(parallel_sum(vec![]), 0);
    }
}
