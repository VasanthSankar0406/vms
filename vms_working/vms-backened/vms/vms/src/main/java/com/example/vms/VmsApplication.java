package com.example.vms;

import com.example.vms.Service.UserService;
import com.example.vms.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class VmsApplication implements CommandLineRunner {

	@Autowired
	private UserService userService;

	public static void main(String[] args) {
		SpringApplication.run(VmsApplication.class, args);
	}

	@Override
	public void run(String... args) {
		// Create default admin user if not exists
		if (userService.findByUsername("admin").isEmpty()) {
			userService.registerUser("admin", "admin123", "System Admin", User.UserRole.ADMIN);
			System.out.println("Default admin user created. Username: admin, Password: admin123");
		}

		// Create default host user if not exists
		if (userService.findByUsername("host").isEmpty()) {
			userService.registerUser("host", "host123", "Default Host", User.UserRole.HOST);
			System.out.println("Default host user created. Username: host, Password: host123");
		}
	}
}