using Shouldly;
using System.Threading.Tasks;
using Xunit;

namespace VimeoDotNet.Tests
{
    public class CategoryTests : BaseTest
    {
        [Fact]
        public async Task GetCategoriesShouldCorrectlyWorkWithParameters()
        {
            var categories = await AuthenticatedClient.GetCategoriesAsync(fields: new[] {"name"});
            categories.ShouldNotBeNull();
            categories.Total.ShouldBeGreaterThan(1);
        }
    }
}
