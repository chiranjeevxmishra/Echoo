package com.csf.Echoo.service;

import com.csf.Echoo.dto.Conversation;
import com.csf.Echoo.dto.OutGoing;
import com.csf.Echoo.dto.Person;
import com.csf.Echoo.dto.Registration;
import com.csf.Echoo.entity.Account;
import com.csf.Echoo.entity.ChatMessage;
import com.csf.Echoo.repo.AccountRepository;
import com.csf.Echoo.repo.MessageRepositpry;
import com.csf.Echoo.webSocket.LiveUpdates;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import org.springframework.data.domain.Pageable;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;

@Service
public class ChatService {

    private final AccountRepository accounts;
    private final MessageRepositpry messages;
    private final PasswordEncoder passwords;
    private final LiveUpdates updates;


    public ChatService(AccountRepository accounts, MessageRepositpry messages, PasswordEncoder passwords, LiveUpdates updates) {
        this.accounts = accounts;
        this.messages = messages;
        this.passwords = passwords;
        this.updates = updates;

    }

    public Person register(Registration data) {
        String username = data.getUsername();
        String displayName = data.getDisplayName();
        String password = data.getPassword();

        Account account = new Account(username, displayName, passwords.encode(password));
        accounts.saveAndFlush(account);
        return new Person(account.username, account.displayName);

    }


    public Person getPerson(String username) {
        Account account = accounts.findById(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        return new Person(account.username, account.displayName);
    }

    public List<Person> search(String query, String currentUsername) {
        String prefix = query.trim().toLowerCase(Locale.ROOT);
        List<Person> people = new ArrayList<>();
        if (!prefix.matches("[a-z0-9_]{1,24}")) {
            return people;
        }
        for (Account account : accounts.findTop20ByUsernameStartingWithAndUsernameNotOrderByUsername(prefix, currentUsername)) {
            people.add(new Person(account.username, account.displayName));
        }

        return people;
    }

    public List<Conversation> conversations(String currentUserName) {
        List<Conversation> conversations = new ArrayList<>();
        for (ChatMessage message : messages.conversations(currentUserName)) {
            String peer = message.sender.equals((currentUserName)) ? message.recipient : message.sender;
            conversations.add(new Conversation(message, getPerson(peer)));
        }

        return conversations;
    }

    public List<ChatMessage> history(String currentUsername, String peer, long before) {
        List<ChatMessage> res = new ArrayList<>(messages.history(currentUsername, peer, before, (Pageable) PageRequest.of(0, 50)));
        Collections.reverse(res);
        return res;
    }

    public ChatMessage send(OutGoing data, String currentUsername) {
        String recipient = data.getRecipient();
        String body = data.getBody();
        if (recipient == null || recipient.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "choose a recipient");
        }

        ChatMessage message = messages.saveAndFlush(new ChatMessage(currentUsername, recipient, body.trim()));
        updates.publish(message);
        return message;
    }
}
