const fs = require('fs');
const path = require('path');

const entities = ['User', 'Role', 'Department', 'Designation', 'Subdesignation', 'Permission'];

const dirs = ['Dtos', 'Repositories', 'Services', 'Controllers'];
dirs.forEach(d => {
    const p = path.join(__dirname, d);
    if (!fs.existsSync(p)) fs.mkdirSync(p);
});

entities.forEach(entity => {
    // DTOs
    const createDto = `namespace HRMS.Api.Dtos\n{\n    public class ${entity}CreateRequest\n    {\n        public string Name { get; set; } = string.Empty;\n    }\n}`;
    const updateDto = `namespace HRMS.Api.Dtos\n{\n    public class ${entity}UpdateRequest\n    {\n        public int Id { get; set; }\n        public string Name { get; set; } = string.Empty;\n    }\n}`;
    
    // User Dto needs different fields, but keeping generic for now or custom for User
    let finalCreateDto = createDto;
    let finalUpdateDto = updateDto;
    if (entity === 'User') {
        finalCreateDto = `namespace HRMS.Api.Dtos\n{\n    public class UserCreateRequest\n    {\n        public string Username { get; set; } = string.Empty;\n        public string Password { get; set; } = string.Empty;\n        public string FullName { get; set; } = string.Empty;\n        public int? DepartmentId { get; set; }\n        public int? DesignationId { get; set; }\n    }\n}`;
        finalUpdateDto = `namespace HRMS.Api.Dtos\n{\n    public class UserUpdateRequest\n    {\n        public int Id { get; set; }\n        public string FullName { get; set; } = string.Empty;\n        public int? DepartmentId { get; set; }\n        public int? DesignationId { get; set; }\n    }\n}`;
    }

    fs.writeFileSync(path.join(__dirname, 'Dtos', `${entity}CreateRequest.cs`), finalCreateDto);
    fs.writeFileSync(path.join(__dirname, 'Dtos', `${entity}UpdateRequest.cs`), finalUpdateDto);

    // Repository Interface
    const iRepo = `using HRMS.Api.Models;\n\nnamespace HRMS.Api.Repositories\n{\n    public interface I${entity}Repository : IGenericRepository<${entity}>\n    {\n    }\n}`;
    fs.writeFileSync(path.join(__dirname, 'Repositories', `I${entity}Repository.cs`), iRepo);

    // Repository Implementation
    const repo = `using HRMS.Api.Data;\nusing HRMS.Api.Models;\n\nnamespace HRMS.Api.Repositories\n{\n    public class ${entity}Repository : GenericRepository<${entity}>, I${entity}Repository\n    {\n        public ${entity}Repository(AppDbContext context) : base(context)\n        {\n        }\n    }\n}`;
    fs.writeFileSync(path.join(__dirname, 'Repositories', `${entity}Repository.cs`), repo);

    // Service Interface
    const iService = `using System.Collections.Generic;\nusing System.Threading.Tasks;\nusing HRMS.Api.Dtos;\nusing HRMS.Api.Models;\n\nnamespace HRMS.Api.Services\n{\n    public interface I${entity}Service\n    {\n        Task<IEnumerable<${entity}>> GetAllAsync();\n        Task<${entity}?> GetByIdAsync(int id);\n        Task AddAsync(${entity}CreateRequest request);\n        Task UpdateAsync(${entity}UpdateRequest request);\n        Task DeleteAsync(int id);\n    }\n}`;
    fs.writeFileSync(path.join(__dirname, 'Services', `I${entity}Service.cs`), iService);

    // Service Implementation
    const service = `using System.Collections.Generic;\nusing System.Threading.Tasks;\nusing HRMS.Api.Dtos;\nusing HRMS.Api.Models;\nusing HRMS.Api.Repositories;\n\nnamespace HRMS.Api.Services\n{\n    public class ${entity}Service : I${entity}Service\n    {\n        private readonly I${entity}Repository _repository;\n\n        public ${entity}Service(I${entity}Repository repository)\n        {\n            _repository = repository;\n        }\n\n        public async Task<IEnumerable<${entity}>> GetAllAsync()\n        {\n            return await _repository.GetAllAsync();\n        }\n\n        public async Task<${entity}?> GetByIdAsync(int id)\n        {\n            return await _repository.GetByIdAsync(id);\n        }\n\n        public async Task AddAsync(${entity}CreateRequest request)\n        {\n            // Mapping logic here (simplified)\n            var entity = new ${entity}();\n            await _repository.AddAsync(entity);\n        }\n\n        public async Task UpdateAsync(${entity}UpdateRequest request)\n        {\n            var entity = await _repository.GetByIdAsync(request.Id);\n            if (entity != null)\n            {\n                // Update logic\n                await _repository.UpdateAsync(entity);\n            }\n        }\n\n        public async Task DeleteAsync(int id)\n        {\n            await _repository.DeleteAsync(id);\n        }\n    }\n}`;
    fs.writeFileSync(path.join(__dirname, 'Services', `${entity}Service.cs`), service);

    // Controller
    const controller = `using HRMS.Api.Dtos;\nusing HRMS.Api.Models;\nusing HRMS.Api.Services;\nusing Microsoft.AspNetCore.Authorization;\nusing Microsoft.AspNetCore.Mvc;\nusing System.Threading.Tasks;\n\nnamespace HRMS.Api.Controllers\n{\n    [Authorize]\n    [ApiController]\n    [Route("api/[controller]")]\n    public class ${entity}sController : ControllerBase\n    {\n        private readonly I${entity}Service _service;\n\n        public ${entity}sController(I${entity}Service service)\n        {\n            _service = service;\n        }\n\n        [HttpGet]\n        [Authorize(Policy = "Permission:View${entity}s")]\n        public async Task<IActionResult> GetAll()\n        {\n            return Ok(await _service.GetAllAsync());\n        }\n\n        [HttpGet("{id}")]\n        [Authorize(Policy = "Permission:View${entity}s")]\n        public async Task<IActionResult> GetById(int id)\n        {\n            var result = await _service.GetByIdAsync(id);\n            if (result == null) return NotFound();\n            return Ok(result);\n        }\n\n        [HttpPost]\n        [Authorize(Policy = "Permission:Add${entity}s")]\n        public async Task<IActionResult> Create([FromBody] ${entity}CreateRequest request)\n        {\n            await _service.AddAsync(request);\n            return Ok();\n        }\n\n        [HttpPut]\n        [Authorize(Policy = "Permission:Edit${entity}s")]\n        public async Task<IActionResult> Update([FromBody] ${entity}UpdateRequest request)\n        {\n            await _service.UpdateAsync(request);\n            return Ok();\n        }\n\n        [HttpDelete("{id}")]\n        [Authorize(Policy = "Permission:Delete${entity}s")]\n        public async Task<IActionResult> Delete(int id)\n        {\n            await _service.DeleteAsync(id);\n            return Ok();\n        }\n    }\n}`;
    fs.writeFileSync(path.join(__dirname, 'Controllers', `${entity}sController.cs`), controller);
});

console.log('Files generated successfully.');
