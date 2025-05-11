package com.example.vms.Repository;

import com.example.vms.model.Visitordetails;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface VisitorRepository extends JpaRepository<Visitordetails, Long> {
    List<Visitordetails> findByDateBetween(LocalDate fromDate, LocalDate toDate);
    List<Visitordetails> findByMeetingPerson(String meetingPerson);
}