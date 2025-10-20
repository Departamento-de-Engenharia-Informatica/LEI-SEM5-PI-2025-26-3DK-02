using DDDSample1.Domain.OperatingStaff;
using DDDSample1.Infrastructure.Shared;

namespace DDDSample1.Infrastructure.OperatingStaff
{
    public class OperatingStaffRepository : BaseRepository<DDDSample1.Domain.OperatingStaff.OperatingStaff, OperatingStaffId>, IOperatingStaffRepository
    {
        public OperatingStaffRepository(DDDSample1DbContext context) : base(context.OperatingStaff)
        {
        }
    }
}
