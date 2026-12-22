package com.jobbridge.controller;

import com.jobbridge.dto.response.ApiResponses.CompanyResponse;
import com.jobbridge.service.RecruiterService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/companies")
@RequiredArgsConstructor
@Tag(name = "Companies", description = "Public company profile endpoints")
public class CompanyController {

    private final RecruiterService recruiterService;

    @GetMapping("/{companyId}")
    @Operation(summary = "Get public company details by ID")
    public ResponseEntity<CompanyResponse> getCompanyById(@PathVariable Long companyId) {
        return ResponseEntity.ok(recruiterService.getPublicCompanyById(companyId));
    }
}
