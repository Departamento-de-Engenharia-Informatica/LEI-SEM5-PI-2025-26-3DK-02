using System;
using System.Net;
using System.Net.Mail;
using System.Threading.Tasks;

namespace DDDSample1.Domain.Authentication
{
    public interface IEmailService
    {
        
        void SendActivationEmail(string email, string activationLink); 
    }
}