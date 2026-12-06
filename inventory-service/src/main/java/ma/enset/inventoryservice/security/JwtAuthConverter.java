package ma.enset.inventoryservice.security;

import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Component
public class JwtAuthConverter implements Converter<Jwt, AbstractAuthenticationToken> {

    private static final String ROLE_PREFIX = "ROLE_";
    private static final String PRINCIPAL_CLAIM = "preferred_username";

    private final JwtGrantedAuthoritiesConverter jwtGrantedAuthoritiesConverter =
            new JwtGrantedAuthoritiesConverter();

    @Override
    public AbstractAuthenticationToken convert(Jwt jwt) {
        Collection<GrantedAuthority> authorities = Stream.concat(
                jwtGrantedAuthoritiesConverter.convert(jwt).stream(),
                Stream.concat(
                        extractRealmRoles(jwt).stream(),
                        extractClientRoles(jwt).stream()
                )
        ).collect(Collectors.toSet());

        return new JwtAuthenticationToken(jwt, authorities, getPrincipalName(jwt));
    }

    /** Retourne preferred_username, ou le subject en fallback */
    private String getPrincipalName(Jwt jwt) {
        String name = jwt.getClaimAsString(PRINCIPAL_CLAIM);
        return (name != null && !name.isBlank()) ? name : jwt.getSubject();
    }

    /** Rôles "realm" (realm_access.roles) */
    private Collection<GrantedAuthority> extractRealmRoles(Jwt jwt) {
        Map<String, Object> realmAccess = jwt.getClaimAsMap("realm_access");
        return extractRolesFromMap(realmAccess);
    }

    /** Rôles "client" (resource_access.<client>.roles) */
    private Collection<GrantedAuthority> extractClientRoles(Jwt jwt) {
        Map<String, Object> resourceAccess = jwt.getClaimAsMap("resource_access");
        if (resourceAccess == null || resourceAccess.isEmpty()) {
            return Collections.emptySet();
        }

        Set<GrantedAuthority> allClientRoles = new HashSet<>();
        for (Object clientObj : resourceAccess.values()) {
            if (clientObj instanceof Map) {
                Map<String, Object> clientMap = (Map<String, Object>) clientObj;
                allClientRoles.addAll(extractRolesFromMap(clientMap));
            }
        }
        return allClientRoles;
    }

    /** Extrait les rôles d'une map {roles: [...]} et ajoute le préfixe ROLE_ */
    private Collection<GrantedAuthority> extractRolesFromMap(Map<String, Object> map) {
        if (map == null || map.isEmpty()) {
            return Collections.emptySet();
        }
        Object rolesObj = map.get("roles");
        if (!(rolesObj instanceof Collection<?> roles)) {
            return Collections.emptySet();
        }
        return roles.stream()
                .filter(Objects::nonNull)
                .map(String::valueOf)
                .filter(r -> !r.isBlank())
                .map(role -> new SimpleGrantedAuthority(
                        role.startsWith(ROLE_PREFIX) ? role : ROLE_PREFIX + role))
                .collect(Collectors.toSet());
    }
}