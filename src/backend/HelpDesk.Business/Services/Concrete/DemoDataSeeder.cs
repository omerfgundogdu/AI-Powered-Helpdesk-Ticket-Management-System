using HelpDesk.Core.Entities;
using HelpDesk.DataAccess.Context;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace HelpDesk.Business.Services.Concrete
{
    public static class DemoDataSeeder
    {
        private const string DemoPassword = "112233";

        private static readonly DemoUserSeed[] DemoUsers =
        {
            new("admin@helpdesk.com", "Admin User", "Admin", null),
            new("kerem.aydin.itagent@helpdesk.com", "Kerem Aydin", "Agent", "IT"),
            new("hande.yener.itagent@helpdesk.com", "Hande Yener", "Agent", "IT"),
            new("selim.arslan.itsupervisor@helpdesk.com", "Selim Arslan", "Supervisor", "IT"),
            new("zeynep.kaya.hragent@helpdesk.com", "Zeynep Kaya", "Agent", "HR"),
            new("deniz.ozkan.hrsupervisor@helpdesk.com", "Deniz Ozkan", "Supervisor", "HR"),
            new("mert.can.financeagent@helpdesk.com", "Mert Can", "Agent", "Finance"),
            new("ela.sahin.operationsagent@helpdesk.com", "Ela Sahin", "Agent", "Operations"),
            new("ayse.demir.user@helpdesk.com", "Ayse Demir", "User", "IT"),
            new("ali.kara.user@helpdesk.com", "Ali Kara", "User", "Finance"),
            new("ece.yilmaz.user@helpdesk.com", "Ece Yilmaz", "User", "HR"),
            new("can.oz.user@helpdesk.com", "Can Oz", "User", "Operations"),
            new("melis.arslan.user@helpdesk.com", "Melis Arslan", "User", "IT"),
            new("fatma.koc.user@helpdesk.com", "Fatma Koc", "User", "HR"),
            new("burak.sen.user@helpdesk.com", "Burak Sen", "User", "Finance"),
            new("derya.akin.user@helpdesk.com", "Derya Akin", "User", "Operations")
        };

        private static readonly DemoTicketSeed[] DemoTickets =
        {
            new(
                "VPN connection problem on remote laptop",
                "VPN disconnects within thirty seconds on a company laptop when working remotely from home.",
                "IT",
                "ayse.demir.user@helpdesk.com",
                null,
                "Open",
                "High",
                10,
                9,
                new[]
                {
                    new DemoMessageSeed("ayse.demir.user@helpdesk.com", "The VPN drops after about thirty seconds whenever I connect from home.", 2)
                }),
            new(
                "Outlook not syncing after password reset",
                "Outlook desktop client stopped downloading mail and calendar updates after a Microsoft password change.",
                "IT",
                "melis.arslan.user@helpdesk.com",
                "kerem.aydin.itagent@helpdesk.com",
                "In Progress",
                "Medium",
                9,
                10,
                new[]
                {
                    new DemoMessageSeed("melis.arslan.user@helpdesk.com", "Outlook stopped syncing right after I changed my Microsoft password yesterday.", 1),
                    new DemoMessageSeed("kerem.aydin.itagent@helpdesk.com", "I have assigned this to myself. Please keep Outlook open while I refresh the profile remotely.", 4),
                    new DemoMessageSeed("melis.arslan.user@helpdesk.com", "Mail started downloading again, but my calendar is still missing the last two meetings.", 7)
                }),
            new(
                "Printer on 3rd floor not responding",
                "Shared printer near the third-floor finance pod shows offline and does not accept jobs from any workstation.",
                "IT",
                "can.oz.user@helpdesk.com",
                "hande.yener.itagent@helpdesk.com",
                "Resolved",
                "Low",
                8,
                8,
                new[]
                {
                    new DemoMessageSeed("can.oz.user@helpdesk.com", "The third-floor printer shows offline even after a reboot.", 1),
                    new DemoMessageSeed("hande.yener.itagent@helpdesk.com", "I restarted the print spooler and pushed the device back to the print server.", 3),
                    new DemoMessageSeed("can.oz.user@helpdesk.com", "Test page worked for me, but duplex printing was still pending.", 6),
                    new DemoMessageSeed("hande.yener.itagent@helpdesk.com", "Duplex driver settings are corrected now and the latest test completed successfully.", 9)
                }),
            new(
                "Cannot login to Windows after security update",
                "User cannot sign in to Windows after the latest security patch and keeps landing in a temporary profile flow.",
                "IT",
                "burak.sen.user@helpdesk.com",
                "hande.yener.itagent@helpdesk.com",
                "Escalated",
                "High",
                7,
                9,
                new[]
                {
                    new DemoMessageSeed("burak.sen.user@helpdesk.com", "After this morning's security update, my Windows login keeps saying temporary profile unavailable.", 1),
                    new DemoMessageSeed("hande.yener.itagent@helpdesk.com", "I ruled out a password reset issue and the Windows profile looks corrupted, so I'm escalating this for supervisor approval before we rebuild it.", 4),
                    new DemoMessageSeed("selim.arslan.itsupervisor@helpdesk.com", "Supervisor review started. I'll approve the profile rebuild and backup restore path next.", 8)
                }),
            new(
                "Slack desktop app crashes on startup",
                "Slack closes immediately after launch on a managed workstation without showing an error message.",
                "IT",
                "derya.akin.user@helpdesk.com",
                "kerem.aydin.itagent@helpdesk.com",
                "Closed",
                "Medium",
                6,
                11,
                new[]
                {
                    new DemoMessageSeed("derya.akin.user@helpdesk.com", "Slack closes immediately after the splash screen on my laptop.", 1),
                    new DemoMessageSeed("kerem.aydin.itagent@helpdesk.com", "I cleared the cached app data and reinstalled the desktop client.", 3),
                    new DemoMessageSeed("derya.akin.user@helpdesk.com", "The app opens now and messages load normally.", 5),
                    new DemoMessageSeed("kerem.aydin.itagent@helpdesk.com", "Closing this one out since the reinstall resolved the crash.", 7)
                }),
            new(
                "New starter workstation setup request",
                "Hardware and accessories are needed for a new starter joining next week, including a laptop, monitor, and headset.",
                "IT",
                "ece.yilmaz.user@helpdesk.com",
                "hande.yener.itagent@helpdesk.com",
                "Transferred",
                "Medium",
                5,
                9,
                new[]
                {
                    new DemoMessageSeed("ece.yilmaz.user@helpdesk.com", "We need a laptop, monitor, and headset ready for a new starter on Monday.", 1),
                    new DemoMessageSeed("zeynep.kaya.hragent@helpdesk.com", "Routing this request to IT because it requires hardware provisioning.", 3),
                    new DemoMessageSeed("hande.yener.itagent@helpdesk.com", "Received in IT queue. I'll reserve the laptop, monitor, and headset and confirm the setup plan today.", 6)
                }),
            new(
                "Annual leave request for July 12-19",
                "Employee needs confirmation on annual leave balance and coverage steps for a planned week off in July.",
                "HR",
                "ali.kara.user@helpdesk.com",
                null,
                "Open",
                "Medium",
                11,
                10,
                new[]
                {
                    new DemoMessageSeed("ali.kara.user@helpdesk.com", "I'd like to request annual leave for July 12 through July 19 and want to confirm coverage steps.", 2)
                }),
            new(
                "Onboarding document issue for contractor account",
                "The onboarding packet for a contractor is missing a required NDA page in the HR portal.",
                "HR",
                "ayse.demir.user@helpdesk.com",
                "zeynep.kaya.hragent@helpdesk.com",
                "In Progress",
                "High",
                9,
                13,
                new[]
                {
                    new DemoMessageSeed("ayse.demir.user@helpdesk.com", "The contractor onboarding packet is missing the NDA signature page in the portal.", 1),
                    new DemoMessageSeed("zeynep.kaya.hragent@helpdesk.com", "I picked this up and sent a corrected packet to the contractor email address.", 3),
                    new DemoMessageSeed("ayse.demir.user@helpdesk.com", "The new link works, but the portal still shows the old incomplete checklist item.", 6)
                }),
            new(
                "Contract update request for home address change",
                "Employee needs a revised contract copy that reflects a new residential address before month end.",
                "HR",
                "melis.arslan.user@helpdesk.com",
                "zeynep.kaya.hragent@helpdesk.com",
                "Resolved",
                "Low",
                8,
                14,
                new[]
                {
                    new DemoMessageSeed("melis.arslan.user@helpdesk.com", "I need my home address updated on my employment contract before month end.", 1),
                    new DemoMessageSeed("zeynep.kaya.hragent@helpdesk.com", "I updated the address in the HR system and generated a fresh contract copy.", 4),
                    new DemoMessageSeed("melis.arslan.user@helpdesk.com", "I reviewed the updated document and the address is correct now.", 8),
                    new DemoMessageSeed("zeynep.kaya.hragent@helpdesk.com", "Marked as resolved now that the updated contract is available in the HR portal.", 10)
                }),
            new(
                "Payroll tax form correction needed",
                "Employee record still reflects an outdated tax form and payroll needs to reprocess the latest submission.",
                "HR",
                "can.oz.user@helpdesk.com",
                "zeynep.kaya.hragent@helpdesk.com",
                "Closed",
                "High",
                7,
                10,
                new[]
                {
                    new DemoMessageSeed("can.oz.user@helpdesk.com", "My latest payslip still reflects the old tax form details.", 1),
                    new DemoMessageSeed("zeynep.kaya.hragent@helpdesk.com", "I corrected the form on file and submitted it for payroll reprocessing.", 3),
                    new DemoMessageSeed("can.oz.user@helpdesk.com", "Thanks, the preview looks right in the payroll portal.", 7),
                    new DemoMessageSeed("zeynep.kaya.hragent@helpdesk.com", "Payroll confirmed the updated details, so I'm closing this request.", 10)
                }),
            new(
                "Maternity leave policy clarification",
                "Employee needs a confirmed written answer on maternity leave timing after a change to the expected due date.",
                "HR",
                "derya.akin.user@helpdesk.com",
                "zeynep.kaya.hragent@helpdesk.com",
                "Escalated",
                "High",
                4,
                9,
                new[]
                {
                    new DemoMessageSeed("derya.akin.user@helpdesk.com", "I need clarification on maternity leave dates because my doctor moved the expected due date forward.", 1),
                    new DemoMessageSeed("zeynep.kaya.hragent@helpdesk.com", "I reviewed the policy, but the updated timing affects benefits and payroll, so I'm escalating this for supervisor review.", 4),
                    new DemoMessageSeed("deniz.ozkan.hrsupervisor@helpdesk.com", "Supervisor review is underway. I'll confirm the benefit timing with payroll and send a written answer next.", 8)
                }),
            new(
                "Employee handbook acknowledgement missing",
                "Signed handbook acknowledgement cannot be located in the personnel record after orientation was completed.",
                "HR",
                "burak.sen.user@helpdesk.com",
                "zeynep.kaya.hragent@helpdesk.com",
                "Transferred",
                "Low",
                3,
                15,
                new[]
                {
                    new DemoMessageSeed("burak.sen.user@helpdesk.com", "My handbook acknowledgement is missing even though I signed it during orientation.", 1),
                    new DemoMessageSeed("ela.sahin.operationsagent@helpdesk.com", "Operations confirmed building orientation was completed, so I'm routing this to HR for personnel record correction.", 3),
                    new DemoMessageSeed("zeynep.kaya.hragent@helpdesk.com", "Received in HR queue. I'll reconcile the acknowledgement in the personnel file.", 6)
                }),
            new(
                "Expense reimbursement issue for client dinner",
                "A reimbursement request has been pending in Finance for several days even though the supporting receipt is uploaded.",
                "Finance",
                "ece.yilmaz.user@helpdesk.com",
                null,
                "Open",
                "High",
                10,
                14,
                new[]
                {
                    new DemoMessageSeed("ece.yilmaz.user@helpdesk.com", "My client dinner reimbursement has been pending since last Friday even though the receipt is uploaded.", 1)
                }),
            new(
                "Invoice approval delay for vendor ACME",
                "Vendor invoice is blocked in the approval chain and needs Finance follow-up to release payment.",
                "Finance",
                "ali.kara.user@helpdesk.com",
                "mert.can.financeagent@helpdesk.com",
                "In Progress",
                "Medium",
                9,
                15,
                new[]
                {
                    new DemoMessageSeed("ali.kara.user@helpdesk.com", "Vendor ACME says our April invoice is still waiting for approval.", 1),
                    new DemoMessageSeed("mert.can.financeagent@helpdesk.com", "I assigned this to myself and found the invoice stuck in the secondary approval step.", 3),
                    new DemoMessageSeed("ali.kara.user@helpdesk.com", "Please keep the vendor copied once the approval is released.", 7)
                }),
            new(
                "Travel payment problem for sales summit",
                "Travel advance was approved but never arrived in the employee bank account before the sales summit.",
                "Finance",
                "ayse.demir.user@helpdesk.com",
                "mert.can.financeagent@helpdesk.com",
                "Resolved",
                "High",
                6,
                9,
                new[]
                {
                    new DemoMessageSeed("ayse.demir.user@helpdesk.com", "The travel advance for the sales summit never reached my account.", 1),
                    new DemoMessageSeed("mert.can.financeagent@helpdesk.com", "I traced the payment and found the bank details were rejected during export.", 3),
                    new DemoMessageSeed("ayse.demir.user@helpdesk.com", "I re-entered the bank details and saved the form again.", 6),
                    new DemoMessageSeed("mert.can.financeagent@helpdesk.com", "The payment was reissued and marked successful by the treasury batch.", 9)
                }),
            new(
                "Corporate card statement mismatch",
                "Card statement shows a duplicate charge that needs review before the monthly expense close.",
                "Finance",
                "burak.sen.user@helpdesk.com",
                "mert.can.financeagent@helpdesk.com",
                "Closed",
                "Medium",
                5,
                11,
                new[]
                {
                    new DemoMessageSeed("burak.sen.user@helpdesk.com", "My corporate card statement shows a duplicate charge from the airport hotel.", 1),
                    new DemoMessageSeed("mert.can.financeagent@helpdesk.com", "The duplicate is a pre-authorization hold, not a settled charge.", 3),
                    new DemoMessageSeed("mert.can.financeagent@helpdesk.com", "The hold dropped off the card feed today, so I'm closing the ticket as resolved.", 7)
                }),
            new(
                "Budget code missing for travel request",
                "Travel request was returned because the form is missing a valid budget code and cost center.",
                "Finance",
                "can.oz.user@helpdesk.com",
                "mert.can.financeagent@helpdesk.com",
                "Transferred",
                "Medium",
                4,
                10,
                new[]
                {
                    new DemoMessageSeed("can.oz.user@helpdesk.com", "My travel request was returned because the budget code field is blank.", 1),
                    new DemoMessageSeed("ela.sahin.operationsagent@helpdesk.com", "Operations confirmed the travel workflow, but this needs Finance because the budget code and cost center are validated there.", 3),
                    new DemoMessageSeed("mert.can.financeagent@helpdesk.com", "Received in Finance queue. I'll add the correct cost center and resubmit the request.", 6)
                }),
            new(
                "Duplicate expense line in reimbursement portal",
                "Expense portal duplicated a taxi claim after a page refresh, inflating the reimbursement total.",
                "Finance",
                "fatma.koc.user@helpdesk.com",
                "mert.can.financeagent@helpdesk.com",
                "Resolved",
                "Low",
                2,
                13,
                new[]
                {
                    new DemoMessageSeed("fatma.koc.user@helpdesk.com", "The reimbursement portal created the same taxi expense twice after page refresh.", 1),
                    new DemoMessageSeed("mert.can.financeagent@helpdesk.com", "I removed the duplicate line and validated the remaining claim total.", 3),
                    new DemoMessageSeed("fatma.koc.user@helpdesk.com", "I refreshed the report and only one line is showing now.", 6),
                    new DemoMessageSeed("mert.can.financeagent@helpdesk.com", "Marked as resolved now that the reimbursement total is back to the correct amount.", 9)
                }),
            new(
                "Office access card problem at side entrance",
                "Access card opens the main gate but fails consistently at a side entrance used by the employee team.",
                "Operations",
                "burak.sen.user@helpdesk.com",
                null,
                "Open",
                "High",
                12,
                8,
                new[]
                {
                    new DemoMessageSeed("burak.sen.user@helpdesk.com", "My office access card works at the main gate but fails at the side entrance.", 1)
                }),
            new(
                "Meeting room equipment issue in Atlas room",
                "Meeting room display cannot detect HDMI input, affecting presentations in the Atlas room.",
                "Operations",
                "ece.yilmaz.user@helpdesk.com",
                "ela.sahin.operationsagent@helpdesk.com",
                "In Progress",
                "Medium",
                7,
                13,
                new[]
                {
                    new DemoMessageSeed("ece.yilmaz.user@helpdesk.com", "The Atlas room display won't detect HDMI input during client meetings.", 1),
                    new DemoMessageSeed("ela.sahin.operationsagent@helpdesk.com", "I reserved the room for troubleshooting and ordered a replacement adapter.", 3),
                    new DemoMessageSeed("ece.yilmaz.user@helpdesk.com", "Please keep the room bookable after 2 PM because we have another presentation.", 6)
                }),
            new(
                "Office maintenance request for AC vent noise",
                "A loud rattling vent is distracting staff and may need a facilities adjustment or repair.",
                "Operations",
                "ali.kara.user@helpdesk.com",
                "ela.sahin.operationsagent@helpdesk.com",
                "Resolved",
                "Medium",
                6,
                9,
                new[]
                {
                    new DemoMessageSeed("ali.kara.user@helpdesk.com", "There is a loud rattling noise coming from the AC vent near my desk.", 1),
                    new DemoMessageSeed("ela.sahin.operationsagent@helpdesk.com", "Maintenance tightened the vent housing and cleaned the filter assembly.", 3),
                    new DemoMessageSeed("ali.kara.user@helpdesk.com", "The noise is gone this morning, but airflow still feels weaker than before.", 6),
                    new DemoMessageSeed("ela.sahin.operationsagent@helpdesk.com", "Facilities increased the airflow setting and confirmed the vent is back within range.", 9)
                }),
            new(
                "Parking sticker replacement needed",
                "Parking sticker has peeled away and security requires a replacement to restore lot access.",
                "Operations",
                "melis.arslan.user@helpdesk.com",
                "ela.sahin.operationsagent@helpdesk.com",
                "Closed",
                "Low",
                3,
                10,
                new[]
                {
                    new DemoMessageSeed("melis.arslan.user@helpdesk.com", "My parking sticker peeled off and security asked me to replace it.", 1),
                    new DemoMessageSeed("ela.sahin.operationsagent@helpdesk.com", "A new sticker is ready at reception for pickup.", 3),
                    new DemoMessageSeed("melis.arslan.user@helpdesk.com", "Picked up the new sticker. Thank you.", 7),
                    new DemoMessageSeed("ela.sahin.operationsagent@helpdesk.com", "Closing this request now that the replacement sticker has been collected.", 10)
                }),
            new(
                "Ergonomic chair delivery status",
                "Employee needs an update on an ergonomic chair request that is still waiting on facilities scheduling.",
                "Operations",
                "ayse.demir.user@helpdesk.com",
                "ela.sahin.operationsagent@helpdesk.com",
                "Transferred",
                "Medium",
                2,
                11,
                new[]
                {
                    new DemoMessageSeed("ayse.demir.user@helpdesk.com", "I was told my ergonomic chair delivery request is still waiting for facilities scheduling.", 1),
                    new DemoMessageSeed("zeynep.kaya.hragent@helpdesk.com", "Routing this request to Operations because delivery scheduling is handled by Facilities.", 3),
                    new DemoMessageSeed("ela.sahin.operationsagent@helpdesk.com", "Received in Operations queue. I'll confirm the delivery slot with the vendor.", 6)
                }),
            new(
                "Visitor badge printing issue at reception",
                "Reception badge printer keeps jamming during guest check-in and needs a short-term workaround plus replacement plan.",
                "Operations",
                "derya.akin.user@helpdesk.com",
                "ela.sahin.operationsagent@helpdesk.com",
                "In Progress",
                "High",
                1,
                9,
                new[]
                {
                    new DemoMessageSeed("derya.akin.user@helpdesk.com", "Reception cannot print visitor badges because the label printer keeps jamming.", 1),
                    new DemoMessageSeed("ela.sahin.operationsagent@helpdesk.com", "I cleaned the feeder path and ordered a fresh label roll.", 3),
                    new DemoMessageSeed("derya.akin.user@helpdesk.com", "The printer worked for two badges, then jammed again during the next group.", 6),
                    new DemoMessageSeed("ela.sahin.operationsagent@helpdesk.com", "I am arranging a replacement printer for the front desk this afternoon.", 9)
                })
        };

        public static async Task SeedAsync(
            IServiceProvider serviceProvider,
            CancellationToken cancellationToken = default)
        {
            await using var scope = serviceProvider.CreateAsyncScope();
            var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();

            await SeedAsync(dbContext, cancellationToken);
        }

        public static async Task SeedAsync(
            AppDbContext dbContext,
            CancellationToken cancellationToken = default)
        {
            await using var transaction = await dbContext.Database
                .BeginTransactionAsync(cancellationToken);

            var departments = await EnsureDepartmentsAsync(dbContext, cancellationToken);
            var users = await EnsureUsersAsync(dbContext, departments, cancellationToken);
            var seededTickets = await EnsureTicketsAsync(dbContext, departments, users, cancellationToken);

            await EnsureMessagesAsync(dbContext, seededTickets, users, cancellationToken);
            await EnsureNotificationsAsync(dbContext, seededTickets, users, cancellationToken);

            await transaction.CommitAsync(cancellationToken);
        }

        private static async Task<Dictionary<string, DepartmentEntity>> EnsureDepartmentsAsync(
            AppDbContext dbContext,
            CancellationToken cancellationToken)
        {
            var departmentNames = DemoUsers
                .Where(seed => !string.IsNullOrWhiteSpace(seed.DepartmentName))
                .Select(seed => seed.DepartmentName!)
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToArray();

            var existingDepartments = await dbContext.Departments
                .ToListAsync(cancellationToken);

            var departmentsByName = existingDepartments
                .GroupBy(department => department.Name, StringComparer.OrdinalIgnoreCase)
                .ToDictionary(
                    group => group.Key,
                    group => group.First(),
                    StringComparer.OrdinalIgnoreCase);

            var hasChanges = false;

            foreach (var departmentName in departmentNames)
            {
                if (departmentsByName.ContainsKey(departmentName))
                {
                    continue;
                }

                var department = new DepartmentEntity
                {
                    Name = departmentName
                };

                dbContext.Departments.Add(department);
                departmentsByName[departmentName] = department;
                hasChanges = true;
            }

            if (hasChanges)
            {
                await dbContext.SaveChangesAsync(cancellationToken);
            }

            return departmentsByName;
        }

        private static async Task<Dictionary<string, UserEntity>> EnsureUsersAsync(
            AppDbContext dbContext,
            IReadOnlyDictionary<string, DepartmentEntity> departmentsByName,
            CancellationToken cancellationToken)
        {
            var demoEmails = DemoUsers
                .Select(user => NormalizeEmail(user.Email))
                .ToArray();

            var existingUsers = await dbContext.Users
                .Where(user => demoEmails.Contains(user.Email.ToLower()))
                .ToListAsync(cancellationToken);

            var usersByEmail = new Dictionary<string, UserEntity>(StringComparer.OrdinalIgnoreCase);

            foreach (var user in existingUsers)
            {
                usersByEmail[NormalizeEmail(user.Email)] = user;
            }

            var hasChanges = false;

            foreach (var seed in DemoUsers)
            {
                var normalizedEmail = NormalizeEmail(seed.Email);
                var departmentId = seed.DepartmentName == null
                    ? (int?)null
                    : departmentsByName[seed.DepartmentName].Id;

                if (!usersByEmail.TryGetValue(normalizedEmail, out var user))
                {
                    user = new UserEntity
                    {
                        Name = seed.Name,
                        Email = normalizedEmail,
                        PasswordHash = BCrypt.Net.BCrypt.HashPassword(DemoPassword),
                        Role = seed.Role,
                        DepartmentId = departmentId
                    };

                    dbContext.Users.Add(user);
                    usersByEmail[normalizedEmail] = user;
                    hasChanges = true;
                    continue;
                }

                if (!string.Equals(user.Name, seed.Name, StringComparison.Ordinal))
                {
                    user.Name = seed.Name;
                    hasChanges = true;
                }

                if (!string.Equals(user.Email, normalizedEmail, StringComparison.Ordinal))
                {
                    user.Email = normalizedEmail;
                    hasChanges = true;
                }

                if (!string.Equals(user.Role, seed.Role, StringComparison.Ordinal))
                {
                    user.Role = seed.Role;
                    hasChanges = true;
                }

                if (user.DepartmentId != departmentId)
                {
                    user.DepartmentId = departmentId;
                    hasChanges = true;
                }

                if (!BCrypt.Net.BCrypt.Verify(DemoPassword, user.PasswordHash))
                {
                    user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(DemoPassword);
                    hasChanges = true;
                }
            }

            if (hasChanges)
            {
                await dbContext.SaveChangesAsync(cancellationToken);
            }

            return usersByEmail;
        }

        private static async Task<List<SeededTicketContext>> EnsureTicketsAsync(
            AppDbContext dbContext,
            IReadOnlyDictionary<string, DepartmentEntity> departmentsByName,
            IReadOnlyDictionary<string, UserEntity> usersByEmail,
            CancellationToken cancellationToken)
        {
            var requesterIds = DemoTickets
                .Select(ticket => usersByEmail[NormalizeEmail(ticket.RequesterEmail)].Id)
                .Distinct()
                .ToArray();

            var ticketTitles = DemoTickets
                .Select(ticket => ticket.Title)
                .Distinct(StringComparer.Ordinal)
                .ToArray();

            var existingTickets = await dbContext.Tickets
                .Where(ticket => requesterIds.Contains(ticket.UserId) && ticketTitles.Contains(ticket.Title))
                .ToListAsync(cancellationToken);

            var ticketsByKey = new Dictionary<string, TicketEntity>(StringComparer.OrdinalIgnoreCase);

            foreach (var ticket in existingTickets)
            {
                ticketsByKey[BuildTicketKey(ticket.Title, ticket.UserId)] = ticket;
            }

            var seededTickets = new List<SeededTicketContext>(DemoTickets.Length);
            var now = DateTime.UtcNow;
            var hasChanges = false;

            foreach (var seed in DemoTickets)
            {
                var requester = usersByEmail[NormalizeEmail(seed.RequesterEmail)];
                var department = departmentsByName[seed.DepartmentName];
                var ticketKey = BuildTicketKey(seed.Title, requester.Id);

                if (!ticketsByKey.TryGetValue(ticketKey, out var ticket))
                {
                    ticket = new TicketEntity();
                    dbContext.Tickets.Add(ticket);
                    ticketsByKey[ticketKey] = ticket;
                }

                var assignedAgentId = string.IsNullOrWhiteSpace(seed.AssignedAgentEmail)
                    ? (int?)null
                    : usersByEmail[NormalizeEmail(seed.AssignedAgentEmail!)].Id;

                var createdDate = BuildSeedDate(now, seed.DaysAgo, seed.HourOfDay);

                if (!string.Equals(ticket.Title, seed.Title, StringComparison.Ordinal))
                {
                    ticket.Title = seed.Title;
                    hasChanges = true;
                }

                if (!string.Equals(ticket.Description, seed.Description, StringComparison.Ordinal))
                {
                    ticket.Description = seed.Description;
                    hasChanges = true;
                }

                if (!string.Equals(ticket.Status, seed.Status, StringComparison.Ordinal))
                {
                    ticket.Status = seed.Status;
                    hasChanges = true;
                }

                if (!string.Equals(ticket.Priority, seed.Priority, StringComparison.Ordinal))
                {
                    ticket.Priority = seed.Priority;
                    hasChanges = true;
                }

                if (ticket.UserId != requester.Id)
                {
                    ticket.UserId = requester.Id;
                    hasChanges = true;
                }

                if (ticket.DepartmentId != department.Id)
                {
                    ticket.DepartmentId = department.Id;
                    hasChanges = true;
                }

                if (ticket.AssignedAgentId != assignedAgentId)
                {
                    ticket.AssignedAgentId = assignedAgentId;
                    hasChanges = true;
                }

                if (ticket.CreatedDate != createdDate)
                {
                    ticket.CreatedDate = createdDate;
                    hasChanges = true;
                }

                seededTickets.Add(new SeededTicketContext(seed, ticket));
            }

            if (hasChanges || dbContext.ChangeTracker.HasChanges())
            {
                await dbContext.SaveChangesAsync(cancellationToken);
            }

            return seededTickets;
        }

        private static async Task EnsureMessagesAsync(
            AppDbContext dbContext,
            IReadOnlyCollection<SeededTicketContext> seededTickets,
            IReadOnlyDictionary<string, UserEntity> usersByEmail,
            CancellationToken cancellationToken)
        {
            var ticketIds = seededTickets
                .Select(seed => seed.Ticket.Id)
                .Distinct()
                .ToArray();

            var existingMessages = await dbContext.TicketMessages
                .Where(message => ticketIds.Contains(message.TicketId))
                .ToListAsync(cancellationToken);

            var duplicateMessages = existingMessages
                .GroupBy(
                    message => BuildMessageKey(message.TicketId, message.UserId, message.Content),
                    StringComparer.OrdinalIgnoreCase)
                .SelectMany(group => group.OrderBy(message => message.Id).Skip(1))
                .ToList();

            if (duplicateMessages.Count > 0)
            {
                dbContext.TicketMessages.RemoveRange(duplicateMessages);
                existingMessages = existingMessages
                    .Except(duplicateMessages)
                    .ToList();
            }

            var messagesByKey = new Dictionary<string, TicketMessageEntity>(StringComparer.OrdinalIgnoreCase);

            foreach (var message in existingMessages)
            {
                var key = BuildMessageKey(message.TicketId, message.UserId, message.Content);
                messagesByKey.TryAdd(key, message);
            }

            var hasChanges = false;
            var demoUserIds = DemoUsers
                .Select(user => usersByEmail[NormalizeEmail(user.Email)].Id)
                .ToHashSet();
            var desiredMessageKeys = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

            foreach (var seededTicket in seededTickets)
            {
                var timeline = BuildMessageTimeline(
                    seededTicket.Ticket.CreatedDate,
                    seededTicket.Seed.Messages);

                foreach (var timelineEntry in timeline)
                {
                    var seedMessage = timelineEntry.Message;
                    var author = usersByEmail[NormalizeEmail(seedMessage.AuthorEmail)];
                    var messageKey = BuildMessageKey(
                        seededTicket.Ticket.Id,
                        author.Id,
                        seedMessage.Content);
                    var createdDate = timelineEntry.CreatedDate;

                    desiredMessageKeys.Add(messageKey);

                    if (messagesByKey.TryGetValue(messageKey, out var existingMessage))
                    {
                        if (existingMessage.CreatedDate != createdDate)
                        {
                            existingMessage.CreatedDate = createdDate;
                            hasChanges = true;
                        }

                        continue;
                    }

                    dbContext.TicketMessages.Add(new TicketMessageEntity
                    {
                        TicketId = seededTicket.Ticket.Id,
                        UserId = author.Id,
                        Content = seedMessage.Content,
                        CreatedDate = createdDate
                    });

                    messagesByKey[messageKey] = new TicketMessageEntity
                    {
                        TicketId = seededTicket.Ticket.Id,
                        UserId = author.Id,
                        Content = seedMessage.Content,
                        CreatedDate = createdDate
                    };
                    hasChanges = true;
                }
            }

            var obsoleteMessages = existingMessages
                .Where(message =>
                    demoUserIds.Contains(message.UserId) &&
                    !desiredMessageKeys.Contains(BuildMessageKey(message.TicketId, message.UserId, message.Content)))
                .ToList();

            if (obsoleteMessages.Count > 0)
            {
                // Keep seeded demo threads deterministic so reruns reset old presentation data.
                dbContext.TicketMessages.RemoveRange(obsoleteMessages);
                hasChanges = true;
            }

            if (hasChanges || duplicateMessages.Count > 0)
            {
                await dbContext.SaveChangesAsync(cancellationToken);
            }
        }

        private static async Task EnsureNotificationsAsync(
            AppDbContext dbContext,
            IReadOnlyCollection<SeededTicketContext> seededTickets,
            IReadOnlyDictionary<string, UserEntity> usersByEmail,
            CancellationToken cancellationToken)
        {
            var notificationSeeds = BuildNotificationSeeds(seededTickets, usersByEmail);
            var ticketIds = seededTickets
                .Select(seed => seed.Ticket.Id)
                .Distinct()
                .ToArray();
            var userIds = DemoUsers
                .Select(user => usersByEmail[NormalizeEmail(user.Email)].Id)
                .Distinct()
                .ToArray();

            var existingNotifications = await dbContext.Notifications
                .Where(notification =>
                    notification.TicketId != null &&
                    ticketIds.Contains(notification.TicketId.Value) &&
                    userIds.Contains(notification.UserId))
                .ToListAsync(cancellationToken);

            var duplicateNotifications = existingNotifications
                .GroupBy(
                    notification => BuildNotificationKey(
                        notification.UserId,
                        notification.TicketId,
                        notification.Title,
                        notification.Message),
                    StringComparer.OrdinalIgnoreCase)
                .SelectMany(group => group.OrderBy(notification => notification.Id).Skip(1))
                .ToList();

            if (duplicateNotifications.Count > 0)
            {
                dbContext.Notifications.RemoveRange(duplicateNotifications);
                existingNotifications = existingNotifications
                    .Except(duplicateNotifications)
                    .ToList();
            }

            var notificationsByKey = new Dictionary<string, NotificationEntity>(StringComparer.OrdinalIgnoreCase);

            foreach (var notification in existingNotifications)
            {
                var key = BuildNotificationKey(
                    notification.UserId,
                    notification.TicketId,
                    notification.Title,
                    notification.Message);

                notificationsByKey.TryAdd(key, notification);
            }

            var hasChanges = false;
            var desiredNotificationKeys = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

            foreach (var seed in notificationSeeds)
            {
                var key = BuildNotificationKey(seed.UserId, seed.TicketId, seed.Title, seed.Message);

                desiredNotificationKeys.Add(key);

                if (!notificationsByKey.TryGetValue(key, out var notification))
                {
                    dbContext.Notifications.Add(new NotificationEntity
                    {
                        UserId = seed.UserId,
                        TicketId = seed.TicketId,
                        Title = seed.Title,
                        Message = seed.Message,
                        IsRead = seed.IsRead,
                        CreatedDate = seed.CreatedDate
                    });

                    hasChanges = true;
                    continue;
                }

                if (notification.IsRead != seed.IsRead)
                {
                    notification.IsRead = seed.IsRead;
                    hasChanges = true;
                }

                if (notification.CreatedDate != seed.CreatedDate)
                {
                    notification.CreatedDate = seed.CreatedDate;
                    hasChanges = true;
                }
            }

            var obsoleteNotifications = existingNotifications
                .Where(notification =>
                    !desiredNotificationKeys.Contains(BuildNotificationKey(
                        notification.UserId,
                        notification.TicketId,
                        notification.Title,
                        notification.Message)))
                .ToList();

            if (obsoleteNotifications.Count > 0)
            {
                dbContext.Notifications.RemoveRange(obsoleteNotifications);
                hasChanges = true;
            }

            if (hasChanges || duplicateNotifications.Count > 0)
            {
                await dbContext.SaveChangesAsync(cancellationToken);
            }
        }

        private static List<DemoNotificationSeed> BuildNotificationSeeds(
            IReadOnlyCollection<SeededTicketContext> seededTickets,
            IReadOnlyDictionary<string, UserEntity> usersByEmail)
        {
            var notificationsByKey = new Dictionary<string, DemoNotificationSeed>(StringComparer.OrdinalIgnoreCase);

            foreach (var seededTicket in seededTickets)
            {
                var ticket = seededTicket.Ticket;
                var seed = seededTicket.Seed;
                var orderedMessages = BuildMessageTimeline(ticket.CreatedDate, seed.Messages)
                    .Select(timelineEntry => new
                    {
                        Message = timelineEntry.Message,
                        Author = usersByEmail[NormalizeEmail(timelineEntry.Message.AuthorEmail)],
                        CreatedDate = timelineEntry.CreatedDate
                    })
                    .OrderBy(message => message.CreatedDate)
                    .ToList();

                var lastActivityDate = orderedMessages.Count == 0
                    ? ticket.CreatedDate
                    : orderedMessages[^1].CreatedDate;

                if (ticket.AssignedAgentId.HasValue)
                {
                    UpsertNotification(
                        notificationsByKey,
                        new DemoNotificationSeed(
                            ticket.AssignedAgentId.Value,
                            ticket.Id,
                            "New Ticket Assigned",
                            $"Ticket #{ticket.Id} has been assigned to you.",
                            IsOlderThanDays(ticket.CreatedDate.AddHours(1), 4),
                            ticket.CreatedDate.AddHours(1)));
                }

                if (ticket.Status == "Transferred")
                {
                    var recipientIds = usersByEmail.Values
                        .Where(user =>
                            user.DepartmentId == ticket.DepartmentId &&
                            (user.Role == "Agent" || user.Role == "Supervisor"))
                        .Select(user => user.Id)
                        .Distinct();

                    foreach (var recipientId in recipientIds)
                    {
                        UpsertNotification(
                            notificationsByKey,
                            new DemoNotificationSeed(
                                recipientId,
                                ticket.Id,
                                "New Ticket Transferred",
                                $"Ticket #{ticket.Id} has been transferred to your department.",
                                IsOlderThanDays(lastActivityDate.AddMinutes(15), 2),
                                lastActivityDate.AddMinutes(15)));
                    }
                }

                if (ticket.Status == "Escalated")
                {
                    var supervisorIds = usersByEmail.Values
                        .Where(user =>
                            user.DepartmentId == ticket.DepartmentId &&
                            user.Role == "Supervisor")
                        .Select(user => user.Id)
                        .Distinct();

                    foreach (var supervisorId in supervisorIds)
                    {
                        UpsertNotification(
                            notificationsByKey,
                            new DemoNotificationSeed(
                                supervisorId,
                                ticket.Id,
                                "Ticket Escalated",
                                $"Ticket #{ticket.Id} has been escalated in your department.",
                                false,
                                lastActivityDate.AddMinutes(30)));
                    }
                }

                if (ticket.Status == "Resolved")
                {
                    UpsertNotification(
                        notificationsByKey,
                        new DemoNotificationSeed(
                            ticket.UserId,
                            ticket.Id,
                            "Ticket Resolved",
                            $"Your ticket #{ticket.Id} has been resolved.",
                            IsOlderThanDays(lastActivityDate.AddHours(1), 3),
                            lastActivityDate.AddHours(1)));
                }

                if (ticket.Status == "Closed")
                {
                    UpsertNotification(
                        notificationsByKey,
                        new DemoNotificationSeed(
                            ticket.UserId,
                            ticket.Id,
                            "Ticket Closed",
                            $"Your ticket #{ticket.Id} has been closed.",
                            IsOlderThanDays(lastActivityDate.AddHours(1), 2),
                            lastActivityDate.AddHours(1)));
                }

                foreach (var message in orderedMessages)
                {
                    if (message.Author.Role == "User")
                    {
                        if (ticket.AssignedAgentId.HasValue)
                        {
                            UpsertNotification(
                                notificationsByKey,
                                new DemoNotificationSeed(
                                    ticket.AssignedAgentId.Value,
                                    ticket.Id,
                                    "New Reply Received",
                                    $"A user replied to ticket #{ticket.Id}.",
                                    IsOlderThanDays(message.CreatedDate.AddMinutes(10), 2),
                                    message.CreatedDate.AddMinutes(10)));
                        }
                        else
                        {
                            var agentIds = usersByEmail.Values
                                .Where(user =>
                                    user.DepartmentId == ticket.DepartmentId &&
                                    user.Role == "Agent")
                                .Select(user => user.Id)
                                .Distinct();

                            foreach (var agentId in agentIds)
                            {
                                UpsertNotification(
                                    notificationsByKey,
                                    new DemoNotificationSeed(
                                        agentId,
                                        ticket.Id,
                                        "New Reply Received",
                                        $"A user replied to ticket #{ticket.Id}.",
                                        IsOlderThanDays(message.CreatedDate.AddMinutes(10), 2),
                                        message.CreatedDate.AddMinutes(10)));
                            }
                        }
                    }

                    if (message.Author.Role == "Agent" ||
                        message.Author.Role == "Supervisor" ||
                        message.Author.Role == "Admin")
                    {
                        UpsertNotification(
                            notificationsByKey,
                            new DemoNotificationSeed(
                                ticket.UserId,
                                ticket.Id,
                                "New Reply",
                                "An agent replied to your ticket.",
                                IsOlderThanDays(message.CreatedDate.AddMinutes(10), 2),
                                message.CreatedDate.AddMinutes(10)));
                    }
                }
            }

            return notificationsByKey.Values.ToList();
        }

        private static void UpsertNotification(
            IDictionary<string, DemoNotificationSeed> notificationsByKey,
            DemoNotificationSeed notification)
        {
            var key = BuildNotificationKey(
                notification.UserId,
                notification.TicketId,
                notification.Title,
                notification.Message);

            if (!notificationsByKey.TryGetValue(key, out var existingNotification) ||
                notification.CreatedDate > existingNotification.CreatedDate)
            {
                notificationsByKey[key] = notification;
            }
        }

        private static DateTime BuildSeedDate(DateTime now, int daysAgo, int hourOfDay)
        {
            return now.Date.AddDays(-daysAgo).AddHours(hourOfDay);
        }

        private static bool IsOlderThanDays(DateTime timestamp, int days)
        {
            return timestamp <= DateTime.UtcNow.AddDays(-days);
        }

        private static List<DemoMessageTimelineEntry> BuildMessageTimeline(
            DateTime ticketCreatedDate,
            IReadOnlyList<DemoMessageSeed> messages)
        {
            var timeline = new List<DemoMessageTimelineEntry>(messages.Count);
            DateTime? previousCreatedDate = null;

            foreach (var message in messages)
            {
                var requestedCreatedDate = ticketCreatedDate.AddHours(message.HoursAfterCreated);
                var createdDate = requestedCreatedDate;

                if (previousCreatedDate.HasValue &&
                    createdDate <= previousCreatedDate.Value)
                {
                    createdDate = previousCreatedDate.Value.AddMinutes(20);
                }

                timeline.Add(new DemoMessageTimelineEntry(message, createdDate));
                previousCreatedDate = createdDate;
            }

            return timeline;
        }

        private static string NormalizeEmail(string email)
        {
            return email.Trim().ToLowerInvariant();
        }

        private static string BuildTicketKey(string title, int requesterId)
        {
            return $"{requesterId}:{title.Trim()}";
        }

        private static string BuildMessageKey(int ticketId, int userId, string content)
        {
            return $"{ticketId}:{userId}:{content.Trim()}";
        }

        private static string BuildNotificationKey(
            int userId,
            int? ticketId,
            string title,
            string message)
        {
            return $"{userId}:{ticketId}:{title.Trim()}:{message.Trim()}";
        }

        private sealed record DemoUserSeed(
            string Email,
            string Name,
            string Role,
            string? DepartmentName);

        private sealed record DemoTicketSeed(
            string Title,
            string Description,
            string DepartmentName,
            string RequesterEmail,
            string? AssignedAgentEmail,
            string Status,
            string Priority,
            int DaysAgo,
            int HourOfDay,
            DemoMessageSeed[] Messages);

        private sealed record DemoMessageSeed(
            string AuthorEmail,
            string Content,
            int HoursAfterCreated);

        private sealed record DemoMessageTimelineEntry(
            DemoMessageSeed Message,
            DateTime CreatedDate);

        private sealed record SeededTicketContext(
            DemoTicketSeed Seed,
            TicketEntity Ticket);

        private sealed record DemoNotificationSeed(
            int UserId,
            int? TicketId,
            string Title,
            string Message,
            bool IsRead,
            DateTime CreatedDate);
    }
}
