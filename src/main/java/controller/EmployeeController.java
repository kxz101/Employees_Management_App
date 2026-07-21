package controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import service.ManagerService;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final ManagerService managerService;

    public EmployeeController( ManagerService managerService) {
        this.managerService = managerService;
    }

    @PostMapping("/register")
    public void registerEmployee(@RequestBody EmployeeCreateDTO dto) {
        managerService.registerEmployee(dto);
    }
}
