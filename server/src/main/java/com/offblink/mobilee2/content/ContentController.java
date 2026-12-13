package com.offblink.mobilee2.content;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/contents")
public class ContentController {

    private final ContentService service;

    public ContentController(ContentService service) {
        this.service = service;
    }

    @GetMapping
    public List<ContentDto> list() {
        return service.list();
    }

    @GetMapping("/search")
    public List<ContentDto> search(@RequestParam(name = "q", defaultValue = "") String q) {
        return service.search(q);
    }
}
