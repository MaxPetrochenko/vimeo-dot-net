using JetBrains.Annotations;
using Newtonsoft.Json;

namespace VimeoDotNet.Models
{
    public class GroupConnections
    {
        /// <summary>
        /// Videos
        /// </summary>
        [PublicAPI]
        [JsonProperty(PropertyName = "videos")]
        public GroupConnectionsEntry Videos { get; set; }

        [PublicAPI]
        [JsonProperty(PropertyName = "users")]
        public GroupConnectionsEntry Users { get; set; }
    }
}
