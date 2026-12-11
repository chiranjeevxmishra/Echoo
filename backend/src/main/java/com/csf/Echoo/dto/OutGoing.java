package com.csf.Echoo.dto;

public class OutGoing {

    private String recipient;
    private String body;

    public OutGoing(){

    }

    public OutGoing(String recipient, String body) {
        this.recipient = recipient;
        this.body = body;
    }

    public String getRecipient() {
        return recipient;
    }

    public void setRecipient(String recipient) {
        this.recipient = recipient;
    }

    public String getBody() {
        return body;
    }

    public void setBody(String body) {
        this.body = body;
    }
}
