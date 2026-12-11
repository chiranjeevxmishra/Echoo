package com.csf.Echoo.controller;


import com.csf.Echoo.dto.Conversation;
import com.csf.Echoo.dto.Person;
import com.csf.Echoo.dto.Registration;
import com.csf.Echoo.dto.OutGoing;
import com.csf.Echoo.entity.ChatMessage;
import com.csf.Echoo.service.ChatService;
import org.springframework.http.HttpStatus;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class Chatcontroller {

    private final ChatService chatService;


    public Chatcontroller(ChatService chatService) {
        this.chatService = chatService;
    }
    @GetMapping("/csrf")
    public Map<String,String>csrf(CsrfToken token)
    {
        return Map.of("token",token.getToken(),"headerName",token.getHeaderName());
    }
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Person register(@RequestBody Registration data){
        return chatService.register(data);
    }

    @GetMapping("/me")
    public Person csrf(Principal principal)
    {
        return chatService.getPerson(principal.getName());
    }

    @GetMapping("/users")
    public List<Person> search(@RequestParam String q, Principal principal)
    {
        return chatService.search(q,principal.getName());
    }

    @GetMapping("/conversations")
    public List<Conversation> conversations(Principal principal)
    {
        return chatService.conversations(principal.getName());
    }

    @GetMapping("/message/{peer}")
    public List<ChatMessage> history(@PathVariable  String peer, @RequestParam long before,Principal principal)
    {
        return chatService.history(principal.getName(),peer,before);
    }

    @PostMapping("/message")
    @ResponseStatus(HttpStatus.CREATED)
    public ChatMessage send(@RequestBody OutGoing data, Principal principal) {
        return chatService.send(data, principal.getName());
    }
}
