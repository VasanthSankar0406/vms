package com.example.vms.Controller;

import com.example.vms.Service.VisitorService;
import com.example.vms.model.Visitordetails;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "http://127.0.0.1:5500")
@RestController
@RequestMapping("/visitor")
public class VisitorController {

    @Autowired
    private VisitorService visitorService;

    @PostMapping("/add-visitors")
    public String addVisitor(@RequestParam String name,
                             @RequestParam String email,
                             @RequestParam String phone,
                             @RequestParam String address,
                             @RequestParam String meetingPerson,
                             @RequestParam String date,
                             @RequestParam String role) {
        visitorService.addVisitor(name, email, phone, address, meetingPerson, date, role);
        return "Visitor Added Successfully";
    }

    @GetMapping("/manage-visitors")
    public List getAllVisitors() {
        return visitorService.manageVisitor();
    }

    @GetMapping("/visitors-between-dates")
    public List getVisitorsBetweenDates(@RequestParam String fromDate, @RequestParam String toDate) {
        LocalDate from = LocalDate.parse(fromDate);
        LocalDate to = LocalDate.parse(toDate);
        return visitorService.getVisitorsBetweenDates(from, to);
    }

    @GetMapping("/{id}")
    public Visitordetails getVisitorById(@PathVariable Long id) {
        return visitorService.getVisitorById(id);
    }

    @PutMapping("/{id}")
    public Visitordetails updateVisitor(@PathVariable Long id, @RequestBody Visitordetails updatedVisitor) {
        return visitorService.updateVisitor(id, updatedVisitor);
    }

    @DeleteMapping("/{id}")
    public void deleteVisitor(@PathVariable Long id) {
        visitorService.deleteVisitor(id);
    }

    // Status management endpoint
    @PutMapping("/{id}/status")
    public ResponseEntity updateVisitorStatus(@PathVariable Long id, @RequestBody Map<String, String> statusUpdate) {
        try {
            Visitordetails.VisitorStatus status = Visitordetails.VisitorStatus.valueOf(statusUpdate.get("status").toUpperCase());
            Visitordetails updatedVisitor = visitorService.updateVisitorStatus(id, status);
            return ResponseEntity.ok(updatedVisitor);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Get visitors by meeting person (host)
    @GetMapping("/by-host/{hostName}")
    public List<Visitordetails> getVisitorsByHost(@PathVariable String hostName) {
        return visitorService.getVisitorsByMeetingPerson(hostName);
    }
}