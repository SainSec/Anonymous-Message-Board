const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function() {
  let testThreadId;
  let testReplyId;
  const testBoard = 'test-board';

  test('Creating a new thread: POST request to /api/threads/{board}', function(done) {
    chai.request(server)
      .post(`/api/threads/${testBoard}`)
      .send({
        text: 'Test thread text',
        delete_password: 'testpassword'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.property(res.body, '_id');
        assert.property(res.body, 'text');
        assert.property(res.body, 'created_on');
        assert.property(res.body, 'bumped_on');
        assert.property(res.body, 'reported');
        assert.property(res.body, 'delete_password');
        assert.property(res.body, 'replies');
        assert.equal(res.body.text, 'Test thread text');
        assert.equal(res.body.delete_password, 'testpassword');
        assert.isArray(res.body.replies);
        testThreadId = res.body._id;
        done();
      });
  });

  test('Viewing the 10 most recent threads with 3 replies each: GET request to /api/threads/{board}', function(done) {
    chai.request(server)
      .get(`/api/threads/${testBoard}`)
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        assert.isAtMost(res.body.length, 10);
        if (res.body.length > 0) {
          const thread = res.body[0];
          assert.property(thread, '_id');
          assert.property(thread, 'text');
          assert.property(thread, 'created_on');
          assert.property(thread, 'bumped_on');
          assert.property(thread, 'replies');
          assert.notProperty(thread, 'delete_password');
          assert.notProperty(thread, 'reported');
          assert.isArray(thread.replies);
          assert.isAtMost(thread.replies.length, 3);
        }
        done();
      });
  });

  test('Deleting a thread with the incorrect password: DELETE request to /api/threads/{board} with an invalid delete_password', function(done) {
    // First create a thread to delete
    chai.request(server)
      .post(`/api/threads/${testBoard}`)
      .send({
        text: 'Thread to delete',
        delete_password: 'testpassword'
      })
      .end(function(err, res) {
        const threadId = res.body._id;
        chai.request(server)
          .delete(`/api/threads/${testBoard}`)
          .send({
            thread_id: threadId,
            delete_password: 'wrongpassword'
          })
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'incorrect password');
            done();
          });
      });
  });

  test('Deleting a thread with the correct password: DELETE request to /api/threads/{board} with a valid delete_password', function(done) {
    // First create a thread to delete
    chai.request(server)
      .post(`/api/threads/${testBoard}`)
      .send({
        text: 'Thread to delete with correct password',
        delete_password: 'testpassword'
      })
      .end(function(err, res) {
        const threadId = res.body._id;
        chai.request(server)
          .delete(`/api/threads/${testBoard}`)
          .send({
            thread_id: threadId,
            delete_password: 'testpassword'
          })
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'success');
            done();
          });
      });
  });

  test('Reporting a thread: PUT request to /api/threads/{board}', function(done) {
    // First create a new thread to report
    chai.request(server)
      .post(`/api/threads/${testBoard}`)
      .send({
        text: 'Thread to report',
        delete_password: 'testpassword'
      })
      .end(function(err, res) {
        testThreadId = res.body._id;
        chai.request(server)
          .put(`/api/threads/${testBoard}`)
          .send({
            thread_id: testThreadId
          })
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'reported');
            done();
          });
      });
  });

  test('Creating a new reply: POST request to /api/replies/{board}', function(done) {
    // First create a thread to reply to
    chai.request(server)
      .post(`/api/threads/${testBoard}`)
      .send({
        text: 'Thread for reply',
        delete_password: 'testpassword'
      })
      .end(function(err, res) {
        const threadId = res.body._id;
        chai.request(server)
          .post(`/api/replies/${testBoard}`)
          .send({
            text: 'Test reply text',
            delete_password: 'replypassword',
            thread_id: threadId
          })
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.property(res.body, '_id');
            assert.property(res.body, 'replies');
            assert.isArray(res.body.replies);
            assert.isAtLeast(res.body.replies.length, 1);
            const reply = res.body.replies[res.body.replies.length - 1];
            assert.property(reply, '_id');
            assert.property(reply, 'text');
            assert.property(reply, 'created_on');
            assert.property(reply, 'delete_password');
            assert.property(reply, 'reported');
            assert.equal(reply.text, 'Test reply text');
            assert.equal(reply.delete_password, 'replypassword');
            testReplyId = reply._id;
            testThreadId = threadId;
            done();
          });
      });
  });

  test('Viewing a single thread with all replies: GET request to /api/replies/{board}', function(done) {
    // First create a thread and reply to view
    chai.request(server)
      .post(`/api/threads/${testBoard}`)
      .send({
        text: 'Thread to view',
        delete_password: 'testpassword'
      })
      .end(function(err, res) {
        const threadId = res.body._id;
        chai.request(server)
          .post(`/api/replies/${testBoard}`)
          .send({
            text: 'Reply to view',
            delete_password: 'replypassword',
            thread_id: threadId
          })
          .end(function(err, res) {
            chai.request(server)
              .get(`/api/replies/${testBoard}`)
              .query({ thread_id: threadId })
              .end(function(err, res) {
                assert.equal(res.status, 200);
                assert.property(res.body, '_id');
                assert.property(res.body, 'text');
                assert.property(res.body, 'created_on');
                assert.property(res.body, 'bumped_on');
                assert.property(res.body, 'replies');
                assert.notProperty(res.body, 'delete_password');
                assert.notProperty(res.body, 'reported');
                assert.isArray(res.body.replies);
                assert.isAtLeast(res.body.replies.length, 1);
                const reply = res.body.replies[0];
                assert.property(reply, '_id');
                assert.property(reply, 'text');
                assert.property(reply, 'created_on');
                assert.notProperty(reply, 'delete_password');
                assert.notProperty(reply, 'reported');
                done();
              });
          });
      });
  });

  test('Deleting a reply with the incorrect password: DELETE request to /api/replies/{board} with an invalid delete_password', function(done) {
    // First create a thread and reply to delete
    chai.request(server)
      .post(`/api/threads/${testBoard}`)
      .send({
        text: 'Thread for reply deletion',
        delete_password: 'testpassword'
      })
      .end(function(err, res) {
        const threadId = res.body._id;
        chai.request(server)
          .post(`/api/replies/${testBoard}`)
          .send({
            text: 'Reply to delete',
            delete_password: 'replypassword',
            thread_id: threadId
          })
          .end(function(err, res) {
            const replyId = res.body.replies[res.body.replies.length - 1]._id;
            chai.request(server)
              .delete(`/api/replies/${testBoard}`)
              .send({
                thread_id: threadId,
                reply_id: replyId,
                delete_password: 'wrongpassword'
              })
              .end(function(err, res) {
                assert.equal(res.status, 200);
                assert.equal(res.text, 'incorrect password');
                done();
              });
          });
      });
  });

  test('Deleting a reply with the correct password: DELETE request to /api/replies/{board} with a valid delete_password', function(done) {
    chai.request(server)
      .delete(`/api/replies/${testBoard}`)
      .send({
        thread_id: testThreadId,
        reply_id: testReplyId,
        delete_password: 'replypassword'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.text, 'success');
        done();
      });
  });

  test('Reporting a reply: PUT request to /api/replies/{board}', function(done) {
    // First create a new reply to report
    chai.request(server)
      .post(`/api/replies/${testBoard}`)
      .send({
        text: 'Reply to report',
        delete_password: 'replypassword',
        thread_id: testThreadId
      })
      .end(function(err, res) {
        const newReplyId = res.body.replies[res.body.replies.length - 1]._id;
        chai.request(server)
          .put(`/api/replies/${testBoard}`)
          .send({
            thread_id: testThreadId,
            reply_id: newReplyId
          })
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'reported');
            done();
          });
      });
  });
});
