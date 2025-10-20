using DDDSample1.Domain.OperatingStaff;
using DDDSample1.Infrastructure.Shared;

namespace DDDSample1.Infrastructure.OperatingStaff
{
    public class OperatingStaffRepository : BaseRepository<OperatingStaff, OperatingStaffId>, IOperatingStaffRepository
    {
        public OperatingStaffRepository(DDDSample1DbContext context) : base(context.OperatingStaffs)
        {
        }
    }
}
