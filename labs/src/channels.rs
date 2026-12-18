use std::{sync::mpsc, thread};

pub fn process(values: Vec<i32>) -> Vec<i32> {
    let (tx, rx) = mpsc::sync_channel(1);
    let worker = thread::spawn(move || {
        for value in values {
            if tx.send(value).is_err() { break; }
        }
    });
    let received: Vec<_> = rx.into_iter().collect();
    worker.join().expect("worker panicked");
    received
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn preserves_fifo_for_one_sender() {
        assert_eq!(process(vec![1, 2, 3]), vec![1, 2, 3]);
    }

    #[test]
    fn terminates_when_sender_drops() {
        assert!(process(vec![]).is_empty());
    }
}
