'use strict';
const db = require('../models/InMemoryDB');

module.exports = function (app) {
  
  app.route('/api/threads/:board')
    .post((req, res) => {
      try {
        const { text, delete_password } = req.body;
        const { board } = req.params;
        
        if (!text || !delete_password) {
          return res.status(400).json({ error: 'Missing required fields' });
        }
        
        const thread = db.createThread(board, text, delete_password);
        res.json(thread);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    })
    .get((req, res) => {
      try {
        const { board } = req.params;
        
        const threads = db.getThreads(board);
        res.json(threads);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    })
    .put((req, res) => {
      try {
        const { board } = req.params;
        const { thread_id } = req.body;
        
        const success = db.reportThread(thread_id, board);
        
        if (!success) {
          return res.status(404).json({ error: 'Thread not found' });
        }
        
        res.send('reported');
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    })
    .delete((req, res) => {
      try {
        const { board } = req.params;
        const { thread_id, delete_password } = req.body;
        
        const success = db.deleteThread(thread_id, board, delete_password);
        
        if (!success) {
          return res.send('incorrect password');
        }
        
        res.send('success');
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });
    
  app.route('/api/replies/:board')
    .post((req, res) => {
      try {
        const { text, delete_password, thread_id } = req.body;
        const { board } = req.params;
        
        if (!text || !delete_password || !thread_id) {
          return res.status(400).json({ error: 'Missing required fields' });
        }
        
        const thread = db.addReply(thread_id, board, text, delete_password);
        
        if (!thread) {
          return res.status(404).json({ error: 'Thread not found' });
        }
        
        res.json(thread);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    })
    .get((req, res) => {
      try {
        const { board } = req.params;
        const { thread_id } = req.query;
        
        if (!thread_id) {
          return res.status(400).json({ error: 'thread_id is required' });
        }
        
        const thread = db.getThread(thread_id, board);
        
        if (!thread) {
          return res.status(404).json({ error: 'Thread not found' });
        }
        
        res.json(thread);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    })
    .put((req, res) => {
      try {
        const { board } = req.params;
        const { thread_id, reply_id } = req.body;
        
        const success = db.reportReply(thread_id, reply_id, board);
        
        if (!success) {
          return res.status(404).json({ error: 'Thread or reply not found' });
        }
        
        res.send('reported');
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    })
    .delete((req, res) => {
      try {
        const { board } = req.params;
        const { thread_id, reply_id, delete_password } = req.body;
        
        const success = db.deleteReply(thread_id, reply_id, board, delete_password);
        
        if (!success) {
          return res.send('incorrect password');
        }
        
        res.send('success');
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

};
