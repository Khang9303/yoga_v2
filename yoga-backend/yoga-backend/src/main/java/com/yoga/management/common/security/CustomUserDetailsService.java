package com.yoga.management.common.security;

import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final NguoiDungRepository nguoiDungRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        NguoiDung nguoiDung = nguoiDungRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new UsernameNotFoundException("Không tìm thấy người dùng với email: " + email));

        boolean isEnabled = Boolean.TRUE.equals(nguoiDung.getTrangThai());
        String password = nguoiDung.getMatKhauHash() != null ? nguoiDung.getMatKhauHash() : "";

        return User.builder()
                .username(nguoiDung.getEmail())
                .password(password)
                .disabled(!isEnabled)
                .authorities(List.of(new SimpleGrantedAuthority(nguoiDung.getVaiTro().getTenVaiTro())))
                .build();
    }
}