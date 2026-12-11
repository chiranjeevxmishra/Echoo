package com.csf.Echoo.dto;

import com.csf.Echoo.entity.ChatMessage;

public class Conversation {

    private Person person;
    private ChatMessage lastMessage;

    public Conversation(){

    }

    public Conversation(ChatMessage lastMessage, Person person) {
        this.lastMessage = lastMessage;
        this.person = person;
    }

    public ChatMessage getLastMessage() {
        return lastMessage;
    }

    public void setLastMessage(ChatMessage lastMessage) {
        this.lastMessage = lastMessage;
    }

    public Person getPerson() {
        return person;
    }

    public void setPerson(Person person) {
        this.person = person;
    }

}
