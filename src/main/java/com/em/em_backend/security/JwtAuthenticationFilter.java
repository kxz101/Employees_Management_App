package com.em.em_backend.security;

import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import com.em.em_backend.model.User;
import org.jspecify.annotations.NonNull;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import com.em.em_backend.repo.UserRepo;
import com.em.em_backend.service.JWTService;

import java.io.IOException;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JWTService jwtService;
    private final UserRepo userRepo;

    public JwtAuthenticationFilter(JWTService jwtService, UserRepo userRepo) {
        this.jwtService = jwtService;
        this.userRepo = userRepo;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {

        String authorizationHeader = request.getHeader(HttpHeaders.AUTHORIZATION);

        //public endpoints will still work, however, unauthenticated.

        if(authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authorizationHeader.substring(7);

        try {
            Long userId = Long.valueOf(jwtService.extractUserId(token));

            User user = userRepo.findById(userId).orElseThrow();

            if (jwtService.isTokenValid(token, user)
                    && SecurityContextHolder
                    .getContext()
                    .getAuthentication() == null) {

                UUID sessionId = jwtService.extractSessionId(token);

                String authorityName =
                        "ROLE_" + user.getRole().name();

                SimpleGrantedAuthority authority =
                        new SimpleGrantedAuthority(authorityName);

                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                                user,
                                null,
                                List.of(authority)
                        );

                authentication.setDetails(sessionId);

                SecurityContextHolder
                        .getContext()
                        .setAuthentication(authentication);
            }
        } catch (JwtException | IllegalArgumentException | NoSuchElementException exception) {
            SecurityContextHolder.clearContext();
        }

        filterChain.doFilter(request, response);



    }
}
