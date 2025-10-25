const { admin, db } = require("../firebase/firebaseAdmin");
const COLL = process.env.FIRESTORE_CHAT_COLLECTION || "chat_transcripts";

/**
 * Save a pair of messages (user + assistant) to a conversation doc.
 * Document structure (conversationId doc):
 *  { uid, conversationId, messages: [ {role, text, ts}, ... ], createdAt, updatedAt }
 */
async function saveChatPair({ uid, conversationId, userMessage, aiMessage, ts = Date.now() }) {
  if (!conversationId) conversationId = `conv_${uid}_${Date.now()}`;
  const docRef = db.collection(COLL).doc(conversationId);

  const userObj = { role: "user", text: userMessage, ts };
  const aiObj = { role: "assistant", text: aiMessage, ts: ts + 1 };

  await docRef.set(
    {
      uid,
      conversationId,
      messages: admin.firestore.FieldValue.arrayUnion(userObj, aiObj),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  return conversationId;
}

/**
 * Load last N messages for a conversation (returns array of {role, text})
 */
async function loadConversationMessages(conversationId, limit = 20) {
  if (!conversationId) return [];
  const docSnap = await db.collection(COLL).doc(conversationId).get();
  if (!docSnap.exists) return [];
  const data = docSnap.data();
  const msgs = data.messages || [];
  return msgs.slice(-limit);
}

module.exports = { saveChatPair, loadConversationMessages };
