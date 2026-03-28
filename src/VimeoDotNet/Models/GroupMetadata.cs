using JetBrains.Annotations;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Text;

namespace VimeoDotNet.Models
{
    public class GroupMetadata
    {
        [PublicAPI]
        [JsonProperty(PropertyName = "connections")]
        public GroupConnections Connections { get; set; }

        [PublicAPI]
        [JsonProperty(PropertyName = "interactions")]
        public GroupInteractions Interactions { get; set; }
    }
}
