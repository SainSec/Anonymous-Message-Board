class InMemoryDB {
  constructor() {
    this.threads = new Map();
    this.nextThreadId = 1;
    this.nextReplyId = 1;
  }

  // Generate unique IDs
  generateThreadId() {
    return this.nextThreadId++;
  }

  generateReplyId() {
    return this.nextReplyId++;
  }

  // Create a new thread
  createThread(board, text, delete_password) {
    const thread = {
      _id: this.generateThreadId(),
      board,
      text,
      delete_password,
      created_on: new Date(),
      bumped_on: new Date(),
      reported: false,
      replies: []
    };
    
    this.threads.set(thread._id, thread);
    return thread;
  }

  // Get threads for a board (most recent 10, sorted by bumped_on)
  getThreads(board) {
    const boardThreads = Array.from(this.threads.values())
      .filter(thread => thread.board === board)
      .sort((a, b) => new Date(b.bumped_on) - new Date(a.bumped_on))
      .slice(0, 10)
      .map(thread => {
        // Create a copy without sensitive data
        const cleanThread = {
          _id: thread._id,
          text: thread.text,
          created_on: thread.created_on,
          bumped_on: thread.bumped_on,
          replies: thread.replies
            .sort((a, b) => new Date(b.created_on) - new Date(a.created_on))
            .slice(0, 3) // Only 3 most recent replies
            .map(reply => ({
              _id: reply._id,
              text: reply.text,
              created_on: reply.created_on
            }))
        };
        return cleanThread;
      });
    
    return boardThreads;
  }

  // Get a single thread with all replies
  getThread(threadId, board) {
    const thread = this.threads.get(parseInt(threadId));
    if (!thread || thread.board !== board) {
      return null;
    }

    // Create a copy without sensitive data
    const cleanThread = {
      _id: thread._id,
      text: thread.text,
      created_on: thread.created_on,
      bumped_on: thread.bumped_on,
      replies: thread.replies.map(reply => ({
        _id: reply._id,
        text: reply.text,
        created_on: reply.created_on
      }))
    };

    return cleanThread;
  }

  // Add a reply to a thread
  addReply(threadId, board, text, delete_password) {
    const thread = this.threads.get(parseInt(threadId));
    if (!thread || thread.board !== board) {
      return null;
    }

    const reply = {
      _id: this.generateReplyId(),
      text,
      delete_password,
      created_on: new Date(),
      reported: false
    };

    thread.replies.push(reply);
    thread.bumped_on = new Date();
    
    return thread;
  }

  // Delete a thread
  deleteThread(threadId, board, delete_password) {
    const thread = this.threads.get(parseInt(threadId));
    if (!thread || thread.board !== board) {
      return false;
    }

    if (thread.delete_password !== delete_password) {
      return false;
    }

    this.threads.delete(parseInt(threadId));
    return true;
  }

  // Delete a reply
  deleteReply(threadId, replyId, board, delete_password) {
    const thread = this.threads.get(parseInt(threadId));
    if (!thread || thread.board !== board) {
      return false;
    }

    const replyIndex = thread.replies.findIndex(reply => reply._id === parseInt(replyId));
    if (replyIndex === -1) {
      return false;
    }

    const reply = thread.replies[replyIndex];
    if (reply.delete_password !== delete_password) {
      return false;
    }

    reply.text = '[deleted]';
    return true;
  }

  // Report a thread
  reportThread(threadId, board) {
    const thread = this.threads.get(parseInt(threadId));
    if (!thread || thread.board !== board) {
      return false;
    }

    thread.reported = true;
    return true;
  }

  // Report a reply
  reportReply(threadId, replyId, board) {
    const thread = this.threads.get(parseInt(threadId));
    if (!thread || thread.board !== board) {
      return false;
    }

    const reply = thread.replies.find(reply => reply._id === parseInt(replyId));
    if (!reply) {
      return false;
    }

    reply.reported = true;
    return true;
  }
}

module.exports = new InMemoryDB(); 