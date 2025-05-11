package com.example.vms.Service;

import com.example.vms.Repository.VisitorRepository;
import com.example.vms.model.Visitordetails;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class VisitorService {
    @Autowired
    private VisitorRepository visitorRepository;

    public void addVisitor(String name, String email, String phone, String address, String meetingPerson, String date, String role) {
        LocalDate visitDate = LocalDate.parse(date); // Date format must be yyyy-MM-dd
        Visitordetails visitor = new Visitordetails(name, email, phone, address, meetingPerson, visitDate, role);
        visitorRepository.save(visitor);
    }

    public List<Visitordetails> manageVisitor() {
        return visitorRepository.findAll();
    }

    public List<Visitordetails> getVisitorsBetweenDates(LocalDate fromDate, LocalDate toDate) {
        return visitorRepository.findByDateBetween(fromDate, toDate);
    }

    public Visitordetails getVisitorById(Long id) {
        Optional<Visitordetails> visitor = visitorRepository.findById(id);
        return visitor.orElseThrow(() -> new RuntimeException("Visitor not found"));
    }

    public Visitordetails updateVisitor(Long id, Visitordetails updatedVisitor) {
        Visitordetails existingVisitor = visitorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Visitor not found"));
        existingVisitor.setName(updatedVisitor.getName());
        existingVisitor.setEmail(updatedVisitor.getEmail());
        existingVisitor.setPhone(updatedVisitor.getPhone());
        existingVisitor.setAddress(updatedVisitor.getAddress());
        existingVisitor.setMeetingPerson(updatedVisitor.getMeetingPerson());
        existingVisitor.setRole(updatedVisitor.getRole());
        return visitorRepository.save(existingVisitor);
    }

    public void deleteVisitor(Long id) {
        visitorRepository.deleteById((long) Math.toIntExact(id));
    }

    // New methods for visitor status management
    public Visitordetails updateVisitorStatus(Long id, Visitordetails.VisitorStatus status) {
        Visitordetails visitor = visitorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Visitor not found"));
        visitor.setStatus(status);
        return visitorRepository.save(visitor);
    }

    public List<Visitordetails> getVisitorsByMeetingPerson(String meetingPerson) {
        return visitorRepository.findByMeetingPerson(meetingPerson);
    }
}