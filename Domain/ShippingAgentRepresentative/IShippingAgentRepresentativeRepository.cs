
using DDDSample1.Domain.Shared;
using System.Threading.Tasks;


namespace DDDSample1.Domain.ShippingAgentRepresentative
{
    public interface IShippingAgentRepresentativeRepository: IRepository<ShippingAgentRepresentative, ShippingAgentRepresentativeId>
    {
        Task<ShippingAgentRepresentative> GetByEmailAsync(string email);
        Task<ShippingAgentRepresentative> GetByCitizenIdAsync(string citizenId);
    }
}