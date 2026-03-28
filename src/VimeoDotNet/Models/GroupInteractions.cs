using JetBrains.Annotations;
using Newtonsoft.Json;

namespace VimeoDotNet.Models
{
    public class GroupInteractions
    {
        /// <summary>
        /// Join
        /// </summary>
        [PublicAPI]
        [JsonProperty(PropertyName = "join")]
        public JoinEntry Join { get; set; }

    }
}
