using JetBrains.Annotations;
using Newtonsoft.Json;

namespace VimeoDotNet.Models
{
    public class JoinEntry
    {
        /// <summary>
        /// IsAdded
        /// </summary>
        [PublicAPI]
        [JsonProperty(PropertyName = "added")]
        public bool IsAdded { get; set; }

        /// <summary>
        /// AddedTime
        /// </summary>
        [PublicAPI]
        [JsonProperty(PropertyName = "added_time")]
        public string AddedTime { get; set; }

        /// <summary>
        /// Type
        /// </summary>
        [PublicAPI]
        [JsonProperty(PropertyName = "type")]
        public string Type { get; set; }

        /// <summary>
        /// Title
        /// </summary>
        [PublicAPI]
        [JsonProperty(PropertyName = "title")]
        public string Title { get; set; }

        /// <summary>
        /// URI
        /// </summary>
        [PublicAPI]
        [JsonProperty(PropertyName = "uri")]
        public string Uri { get; set; }
    }
}
