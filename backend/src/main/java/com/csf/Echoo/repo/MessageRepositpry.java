package com.csf.Echoo.repo;

import com.csf.Echoo.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import org.springframework.data.domain.Pageable;
import java.util.List;

public interface MessageRepositpry extends JpaRepository<ChatMessage,Long> {


    @Query("select m from ChatMessage m where " +
            "((m.sender = :me and m.recipient = :peer) " +
            "or (m.sender = :peer and m.recipient = :me)) " +
            "and m.id < :before order by m.id desc")
    List<ChatMessage> history(
            String me,
            String peer,
            long before,
            Pageable page
    );

    @Query("select m from ChatMessage m where (m.sender = :me or m.recipient = :me) " +
            "and not exists (" +
            "select newer.id from ChatMessage newer " +
            "where (newer.sender = :me or newer.recipient = :me) " +
            "and ((newer.sender = m.sender and newer.recipient = m.recipient) " +
            "or (newer.sender = m.recipient and newer.recipient = m.sender)) " +
            "and newer.id > m.id) " +
            "order by m.sendAt desc, m.id desc")
    List<ChatMessage> conversations(String me);





}
