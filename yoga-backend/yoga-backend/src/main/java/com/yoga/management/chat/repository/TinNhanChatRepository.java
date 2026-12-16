package com.yoga.management.chat.repository;

import com.yoga.management.chat.entity.TinNhanChat;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TinNhanChatRepository extends JpaRepository<TinNhanChat, Integer> {

    @Query("""
            SELECT t FROM TinNhanChat t
            JOIN FETCH t.nguoiGui g
            JOIN FETCH t.nguoiNhan n
            WHERE (g.nguoiDungId = :userA AND n.nguoiDungId = :userB)
               OR (g.nguoiDungId = :userB AND n.nguoiDungId = :userA)
            ORDER BY t.thoiGianGui DESC, t.tinNhanId DESC
            """)
    Page<TinNhanChat> findConversationPage(
            @Param("userA") Integer userA,
            @Param("userB") Integer userB,
            Pageable pageable);

    @Query("""
            SELECT t FROM TinNhanChat t
            JOIN FETCH t.nguoiGui g
            JOIN FETCH t.nguoiNhan n
            WHERE (g.nguoiDungId = :userA AND n.nguoiDungId = :userB)
               OR (g.nguoiDungId = :userB AND n.nguoiDungId = :userA)
            ORDER BY t.thoiGianGui ASC, t.tinNhanId ASC
            """)
    List<TinNhanChat> findFullConversation(@Param("userA") Integer userA, @Param("userB") Integer userB);

    @Query("""
            SELECT DISTINCT u.nguoiDungId FROM NguoiDung u
            WHERE u.nguoiDungId IN (
                SELECT DISTINCT t.nguoiNhan.nguoiDungId FROM TinNhanChat t WHERE t.nguoiGui.nguoiDungId = :userId
                UNION
                SELECT DISTINCT t.nguoiGui.nguoiDungId FROM TinNhanChat t WHERE t.nguoiNhan.nguoiDungId = :userId
            )
            """)
    List<Integer> findPartnerIds(@Param("userId") Integer userId);

    @Modifying
    @Query("""
            UPDATE TinNhanChat t
            SET t.daDoc = true
            WHERE t.nguoiGui.nguoiDungId = :senderId
              AND t.nguoiNhan.nguoiDungId = :receiverId
              AND t.daDoc = false
            """)
    int markAsRead(@Param("senderId") Integer senderId, @Param("receiverId") Integer receiverId);

    @Query("""
            SELECT COUNT(t) FROM TinNhanChat t
            WHERE t.nguoiGui.nguoiDungId = :senderId
              AND t.nguoiNhan.nguoiDungId = :receiverId
              AND t.daDoc = false
            """)
    long countUnreadFromSender(@Param("senderId") Integer senderId, @Param("receiverId") Integer receiverId);

    @Query("""
            SELECT COUNT(t) FROM TinNhanChat t
            WHERE t.nguoiNhan.nguoiDungId = :receiverId
              AND t.daDoc = false
            """)
    long countTotalUnreadForUser(@Param("receiverId") Integer receiverId);

    @Query(value = """
            SELECT TOP 1 b.TenBuoiHoc
            FROM DatLich dl
            JOIN BuoiHoc b ON dl.BuoiHocID = b.BuoiHocID
            JOIN HuanLuyenVien hlv ON b.HLVID = hlv.HLVID
            JOIN DangKyHoc dk ON dl.DangKyID = dk.DangKyID
            WHERE dl.HocVienID = :hocVienUserId
              AND hlv.NguoiDungID = :hlvUserId
              AND dl.TrangThai = N'DA_DAT'
              AND b.TrangThai <> N'HUY'
              AND dk.TrangThaiDangKy = N'THANH_CONG'
            ORDER BY b.NgayHoc DESC, b.GioBatDau DESC
            """, nativeQuery = true)
    Optional<String> findLatestEligibleSessionTitle(
            @Param("hocVienUserId") Integer hocVienUserId,
            @Param("hlvUserId") Integer hlvUserId);

    @Query(value = """
            SELECT CASE WHEN EXISTS (
                SELECT 1
                FROM DatLich dl
                JOIN BuoiHoc b ON dl.BuoiHocID = b.BuoiHocID
                JOIN HuanLuyenVien hlv ON b.HLVID = hlv.HLVID
                JOIN DangKyHoc dk ON dl.DangKyID = dk.DangKyID
                WHERE dl.HocVienID = :hocVienUserId
                  AND hlv.NguoiDungID = :hlvUserId
                  AND dl.TrangThai = N'DA_DAT'
                  AND b.TrangThai <> N'HUY'
                  AND dk.TrangThaiDangKy = N'THANH_CONG'
                  AND b.NgayHoc >= :minSessionDate
            ) THEN 1 ELSE 0 END
            """, nativeQuery = true)
    int existsEligibleStudentTrainerRelation(
            @Param("hocVienUserId") Integer hocVienUserId,
            @Param("hlvUserId") Integer hlvUserId,
            @Param("minSessionDate") LocalDate minSessionDate);
}
