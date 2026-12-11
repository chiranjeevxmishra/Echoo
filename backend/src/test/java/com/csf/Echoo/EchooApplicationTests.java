package com.csf.Echoo;

import com.csf.Echoo.entity.ChatMessage;
import com.csf.Echoo.repo.MessageRepositpry;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.PageRequest;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@SpringBootTest
class EchooApplicationTests {

	@Autowired
	private MessageRepositpry messages;

	@Test
	void contextLoads() {
	}

	@Test
	@Transactional
	void conversationsReturnOneLatestMessagePerParticipantPair() {
		String me = "test_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
		String firstPeer = "peer_a_" + UUID.randomUUID().toString().substring(0, 8);
		String secondPeer = "peer_b_" + UUID.randomUUID().toString().substring(0, 8);

		ChatMessage first = new ChatMessage(me, firstPeer, "first message");
		first.sendAt = Instant.parse("2026-01-01T10:00:00Z");
		messages.saveAndFlush(first);
		ChatMessage latest = new ChatMessage(firstPeer, me, "reply");
		latest.sendAt = Instant.parse("2026-01-02T10:00:00Z");
		messages.saveAndFlush(latest);
		ChatMessage otherConversation = new ChatMessage(me, secondPeer, "another chat");
		otherConversation.sendAt = Instant.parse("2026-01-03T10:00:00Z");
		messages.saveAndFlush(otherConversation);

		List<ChatMessage> conversations = messages.conversations(me);

		Assertions.assertEquals(2, conversations.size());
		Assertions.assertEquals(otherConversation.id, conversations.get(0).id);
		Assertions.assertEquals(latest.id, conversations.get(1).id);
		Assertions.assertEquals(2, messages.history(me, firstPeer, Long.MAX_VALUE, PageRequest.of(0, 50)).size());
		Assertions.assertNotEquals(first.id, latest.id);
	}
}
