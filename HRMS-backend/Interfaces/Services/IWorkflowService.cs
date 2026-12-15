using HRMS.Api.Dtos;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace HRMS.Api.Interfaces.Services
{
    public interface IWorkflowService
    {
        Task<IEnumerable<WorkflowDefinitionResponse>> GetDefinitionsAsync();
        Task<WorkflowDefinitionResponse?> GetDefinitionAsync(int id);
        Task<WorkflowDefinitionResponse> CreateDefinitionAsync(WorkflowDefinitionCreateRequest request, int createdByUserId);
        Task<bool> UpdateDefinitionAsync(WorkflowDefinitionUpdateRequest request);
        Task<bool> DeleteDefinitionAsync(int id);
        Task<WorkflowRequestResponse> SubmitRequestAsync(WorkflowRequestCreateRequest request, int userId);
        Task<IEnumerable<WorkflowRequestResponse>> GetRequestsAsync(int userId, bool viewAll);
        Task<IEnumerable<WorkflowRequestResponse>> GetMyApprovalsAsync(int userId, bool viewAll = false);
        Task<WorkflowRequestResponse?> GetRequestAsync(int id, int userId, bool viewAll);
        Task<bool> ActOnTaskAsync(int taskId, WorkflowActionRequest request, int userId, bool isMainAdmin = false);
        Task<IEnumerable<WorkflowActionResponse>> GetHistoryAsync(int requestId, int userId, bool viewAll);
    }
}
