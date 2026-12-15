package com.yoga.management.chat.repository;

import com.yoga.management.chat.entity.TinNhanChat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TinNhanChatRepository extends JpaRepository<TinNhanChat, Integer> {

    @Query("""
            SELECT t FROM TinNhanChat t
            JOIN FETCH t.nguoiGui g
            JOIN FETCH t.nguoiNhan n
            WHERE (g.nguoiDungId = :userA AND n.nguoiDungId = :userB)
               OR (g.nguoiDungId = :userB AND n.nguoiDungId = :userA)
            ORDER BY t.thoiGianGui ASC, t.tinNhanId ASC
            """)
    List<TinNhanChat> findConversation(@Param("userA") Integer userA, @Param("userB") Integer userB);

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
}
