use std::sync::{Arc, Mutex};
use std::thread;

pub fn increment_all(workers: usize) -> usize {
    let count = Arc::new(Mutex::new(0));
    let mut handles = Vec::new();
    for _ in 0..workers {
        let count = Arc::clone(&count);
        handles.push(thread::spawn(move || {
            *count.lock().expect("poisoned lock") += 1;
        }));
    }
    for handle in handles {
        handle.join().expect("worker panicked");
    }
    let result = *count.lock().expect("poisoned lock");
    result
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn no_lost_updates() {
        assert_eq!(increment_all(20), 20);
        assert_eq!(increment_all(0), 0);
    }
}
